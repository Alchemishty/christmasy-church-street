// A stride spans two footfalls. Distances in metres, rates per second.
export const filmStroll={
  cadence:2.4, stride:1.56, stance:.57,
  get speed(){return this.cadence*this.stride/2},
  lift:.158, bob:.036, arms:.48, sway:.052,
  accel:11, decel:15,
  // Angles in radians except the anatomical knee limit in degrees.
  kneeLimit:104, kneeFlex:.044, swingWidth:.068,
  pelvis:.068, shoulderTwist:.188, headTurn:.225,
  fabricResponse:22, hemRise:.032, scarfSwing:.21, bagSwing:.22,
  // Pivot timings are seconds. The landing follows the predicted hip
  // heading in radians and travel along the new direction in metres.
  pivot:{brake:23,hold:.084,end:.222,lead:.1785,angle:1.35,
    land:.132,push:.18,release:.40,resume:.145},
  // At half stick, shorten both the step and its frequency.
  amplitude(speed){return Math.min(1,(speed/this.speed)**.67)},
  cycles(speed){return speed?speed/(this.stride*this.amplitude(speed)):0}
}

// Keep recorded paths and camera cues at their authored pace.
// Scale braking with speed to retain the same stopping distance.
const playRate=1.4
export const stroll={
  ...filmStroll,
  cadence:filmStroll.cadence*playRate, decel:filmStroll.decel*playRate,
  get speed(){return this.cadence*this.stride/2},
  pivot:{...filmStroll.pivot,brake:filmStroll.pivot.brake*playRate,
    lead:.28,angle:1.5,end:.208,resume:.11,release:.368}
}
