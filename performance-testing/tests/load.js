import { customerJourney } from "../lib/flow.js";
import { THRESHOLDS } from "../lib/config.js";

export const options = {
  stages: [
    { duration: "1m", target: 20 },  
    { duration: "3m", target: 20 }, 
    { duration: "30s", target: 0 }  
  ],
  thresholds: THRESHOLDS
};

export default function () {
  customerJourney();
}
