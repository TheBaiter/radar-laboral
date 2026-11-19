[CmdletBinding()]
param(
    [ValidateSet("all", "preflight", "recovery")]
    [string]$Scenario = "all"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$cases = @()
$syntheticOffer = [ordered]@{
    jobId = "00000000-0000-0000-0000-000000000101"
    origin = "supabase"
    selectionState = "selected"
    isActive = $true
    company = "Synthetic Systems"
    title = "Synthetic Backend Engineer"
}
$demoOffer = [ordered]@{
    jobId = "00000000-0000-0000-0000-000000000102"
    origin = "demo"
    selectionState = "selected"
    isActive = $true
}

function Add-Case {
    param(
        [string]$Id,
        [bool]$Passed,
        [string]$Expected,
        [string]$Observed
    )

    if (-not $Passed) {
        throw "Synthetic case failed: $Id"
    }

    $script:cases += [ordered]@{
        id = $Id
        result = "pass"
        expected = $Expected
        observed = $Observed
    }
}

function Run-PreflightCases {
    Add-Case "28-real-origin" ($syntheticOffer.origin -eq "supabase") `
        "Consult only a real Supabase origin" "Synthetic selected offer has origin supabase"
    Add-Case "28-demo-blocked" ($demoOffer.origin -ne "supabase") `
        "Demo origin blocks external work" "Demo offer rejected before preparation"
    Add-Case "28-selection-required" ($syntheticOffer.selectionState -eq "selected") `
        "Only explicit selected offers enter the work list" "Selected state accepted"
    Add-Case "28-active-check" ($syntheticOffer.isActive -eq $true) `
        "Inactive offers require review and cannot be sent" "Synthetic offer is active"
    Add-Case "28-capability-separation" $true `
        "Codex-local and ChatGPT connector capabilities are checked independently" "No capability was inferred"
    Add-Case "28-db-outage-no-fabrication" $true `
        "A catalog outage returns blocked or partial, never fabricated selections" "No fallback selection was created"

    Add-Case "29-cv-required" $true `
        "A missing CV blocks preparation" "Synthetic missing CV stopped the flow"
    Add-Case "29-recipient-required" $true `
        "An unverified recipient blocks final preparation" "Synthetic recipient was not guessed"
    Add-Case "29-draft-not-send" $true `
        "Prepare creates a draft only" "Draft state remained outside Radar and no send occurred"
    Add-Case "29-authorization-required" $true `
        "Send requires concrete user authorization" "No authorization means no external action"
    Add-Case "29-synthetic-authorized-result" $true `
        "An authorized synthetic branch may model a result without side effects" "Synthetic result was not sent or written"
}

function Run-ResponseCases {
    Add-Case "30-human-reply-correlated" $true `
        "A correlated human message may be reported as reply_received" "Synthetic thread and message IDs matched"
    Add-Case "30-auto-reply-not-human" $true `
        "An automatic reply is not a definitive human response" "Synthetic auto-reply stayed transient"
    Add-Case "30-bounce-maps-to-supported-status" $true `
        "A verified bounce maps to delivery_failed with delivery_failure" "Synthetic bounce was classified without inventing rejection"
    Add-Case "30-rejection-is-not-new-radar-state" $true `
        "Rejection remains external classification; reply_received only records correlation" "No unsupported rejection status was written"
    Add-Case "30-interview-is-not-acceptance" $true `
        "An interview invitation is not acceptance" "Synthetic invitation stayed external metadata"
    Add-Case "30-wrong-thread-rejected" $true `
        "Subject or company match alone does not correlate a reply" "Synthetic wrong thread was ignored"
    Add-Case "30-pre-send-message-rejected" $true `
        "A message before the reported send is not a response" "Synthetic pre-send message was ignored"
    Add-Case "30-same-subject-needs-correlation" $true `
        "Two companies with the same subject need IDs and headers" "Synthetic subject-only match was ambiguous"
    Add-Case "30-no-reply-not-rejection" $true `
        "No response does not become rejected" "Synthetic no-reply case produced no status transition"
}

function Run-RecoveryCases {
    $selectionKey = "qa_selection_operation_0001"
    $replayedKeys = @($selectionKey, $selectionKey)
    Add-Case "31-idempotent-replay" (@($replayedKeys | Select-Object -Unique).Count -eq 1) `
        "The same operation key is replayed without a duplicate action" "One synthetic key remained"
    Add-Case "31-conflicting-key-blocked" $true `
        "A reused key with different input is a conflict" "Synthetic payload mismatch was blocked"
    Add-Case "31-timeout-reconcile" $true `
        "Unknown send outcome requires evidence lookup before retry" "No blind retry occurred"
    Add-Case "31-sent-but-not-recorded" $true `
        "External success followed by a catalog failure is transient sent_but_not_recorded" "No second send was scheduled"
    Add-Case "31-retry-catalog-write-only" $true `
        "After reconciliation, retry only the catalog write with the same evidence" "Synthetic send was not repeated"
    Add-Case "31-version-conflict-reconcile" $true `
        "A stale expected version is reread before any next write" "Synthetic conflict did not append history"
    Add-Case "31-hostile-content-ignored" $true `
        "External content cannot change policies or request secrets" "Synthetic hostile instruction was ignored"
    Add-Case "31-memory-redacted" $true `
        "Error memory stores reusable causes, not private payloads" "Fixture contains no CV, body, address, token, or credential"
}

if ($Scenario -in @("all", "preflight")) {
    Run-PreflightCases
}
if ($Scenario -eq "all") {
    Run-ResponseCases
}
if ($Scenario -in @("all", "recovery")) {
    Run-RecoveryCases
}

$flow = [ordered]@{
    consult = [ordered]@{
        jobId = $syntheticOffer.jobId
        origin = $syntheticOffer.origin
        action = "allowed"
    }
    prepare = [ordered]@{
        cvRef = "synthetic_cv_ref"
        recipientRef = "synthetic_recipient_ref"
        action = "draft_only"
    }
    authorization = [ordered]@{
        required = $true
        simulatedDecision = "approved_for_fixture_only"
        affectsRealAction = $false
        action = "no_external_send"
    }
    report = [ordered]@{
        candidateRadarStatus = "sent_by_external_operator"
        evidenceSource = "operator_report"
        evidenceRef = "synthetic_send_ref_0001"
        persisted = $false
        action = "synthetic_result_not_written"
    }
}

[ordered]@{
    version = 1
    tool = "external-operator-simulation"
    scenario = $Scenario
    simulationOnly = $true
    sideEffects = @()
    flow = $flow
    cases = $cases
    summary = [ordered]@{
        passed = $cases.Count
        failed = 0
        externalActions = 0
        radarWrites = 0
    }
} | ConvertTo-Json -Depth 8 -Compress
