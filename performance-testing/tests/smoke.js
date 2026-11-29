import { customerJourney } from "../lib/flow.js";
import { THRESHOLDS } from "../lib/config.js";

export const options = {
  vus: 1,
  duration: "30s",
  thresholds: THRESHOLDS
};

export default function () {
  customerJourney();
}
