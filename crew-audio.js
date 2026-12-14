// A dry relay and a brief intercom tone. Use the existing master bus so
// orders remain audible while paused and follow the user's volume setting.
export function crewCue(name, master, note, burst) {
  switch (name) {
    case 'crewAck':
      burst(master, 1420, .12, .063)
      note(master, 555, .065, .021, .17, 576, .007)
      note(master, 1114, .015, .021, .08, 1146, .004)
      break
    case 'crewCancel':
      burst(master, 830, .16, .079)
      note(master, 490, .059, .012, .10, 441, .005)
      note(master, 330, .072, .078, .19, 295, .008)
      break
    case 'crewStart':
      // A low double knock and rising answer distinguish work from receipt.
      note(master, 204, .082, 0, .091, 133, .003)
      note(master, 222, .064, .055, .09, 146, .003)
      note(master, 554, .061, .078, .13, 554, .006)
      note(master, 740, .064, .15, .21, 740, .007)
      break
    default:
      return false
  }
  return true
}
