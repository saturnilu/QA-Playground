import { customerJourney } from "../lib/flow.js";
import { THRESHOLDS } from "../lib/config.js";

export const options = {
  stages: [
    { duration: "1m", target: 20 },
    { duration: "2m", target: 20 },
    { duration: "1m", target: 50 },
    { duration: "2m", target: 50 },
    { duration: "1m", target: 100 },
    { duration: "2m", target: 100 },
    { duration: "1m", target: 0 }
  ],
  thresholds: THRESHOLDS
};

export default function () {
  customerJourney();
}
