import { jobicyConnector } from "./jobicy";
import { remotiveConnector } from "./remotive";
import { remoteOkConnector } from "./remoteok";
import type { JobConnector } from "./contracts";

export const connectors: JobConnector[] = [remotiveConnector, jobicyConnector, remoteOkConnector];
