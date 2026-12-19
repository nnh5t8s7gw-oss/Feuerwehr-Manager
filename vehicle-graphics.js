// For future individual artwork: assign a relative filename and orientation
// (degrees from north for an unrotated image) to a vehicle type, e.g.
// hlf: {src:'hlf.png',orientation:90}. Add the file to the SW asset list.
export const vehicleGraphics={};
export function graphicFor(type){return vehicleGraphics[type]||null}
