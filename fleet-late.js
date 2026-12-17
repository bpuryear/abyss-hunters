// Approximate visual scale in metres. Resilience is a fictional game score by slot.
const row = (name, nation, kind, length, beam, shape, resilience, caption, model) =>
  ({name, nation, kind, length, beam, shape, resilience, caption, ...(model&&{model})})

export const later = [
  // North Atlantic, 1987
  [
    row('Victor III', 'USSR', 'sub', 106, 11, 'sub', 2, 'The first boats of this series entered service in the late 1970s.'),
    row('Boris Chilikin', 'USSR', 'ship', 162, 21, 'tanker', 2, 'The class takes its name from the oiler Boris Chilikin.'),
    row('Krivak I', 'USSR', 'ship', 123, 14, 'escort', 1, 'The first ship of the class was named Bditelnyy.'),
    row('Trafalgar', 'UK', 'sub', 85, 10, 'sub', 3, 'Barrow-in-Furness built all seven boats in the class.'),
    row('Kola wharf', 'USSR', 'site', 150, 60, 'site', 2, 'Murmansk was founded in 1916.'),
    row('Invincible', 'UK', 'ship', 210, 28, 'carrier', 3, 'The three sisters were Invincible, Illustrious and Ark Royal.'),
    row('Iowa', 'USA', 'ship', 270, 33, 'capital', 2, 'Four ships of the class were completed.'),
    row('Fort Grange', 'UK', 'ship', 185, 24, 'cargo', 1, 'Fort Grange was later renamed Fort Rosalie.'),
    row('Royal Viking Star', 'Norway', 'ship', 205, 25, 'liner', 2, 'Royal Viking Star was lengthened in 1981.'),
    row('Oberon', 'Canada', 'sub', 90, 8, 'sub', 1, 'Canada commissioned three British-built boats of this class.'),
  ],
  // Mediterranean, 1917
  [
    row('U-27', 'Austria-Hungary', 'sub', 37, 4, 'sub', 2, 'The class included boats built at both Pola and Fiume.','u27'),
    row('Gäa', 'Austria-Hungary', 'ship', 120, 16, 'cargo', 2, 'Gäa was a converted merchant steamer.','gaa'),
    row('Huszár', 'Austria-Hungary', 'ship', 68, 6, 'escort', 1, 'The original Huszár was built in Britain.','huszar'),
    row('E class', 'UK', 'sub', 55, 7, 'sub', 3, 'Australia also commissioned two E-class boats.'),
    row('Pola wharf', 'Austria-Hungary', 'site', 150, 60, 'site', 2, 'Pola is the Italian name of the city now known as Pula.'),
    row('Conte di Cavour', 'Italy', 'ship', 176, 28, 'capital', 3, 'The lead ship took its name from an Italian statesman.'),
    row('Courbet', 'France', 'ship', 166, 27, 'capital', 2, 'The class comprised four ships, including France and Paris.'),
    row('Flower', 'UK', 'ship', 81, 10, 'escort', 1, 'The Royal Navy named these First World War sloops after plants.','sloop'),
    row('Kaiser Franz Joseph I', 'Austria-Hungary', 'ship', 152, 19, 'liner', 2, 'This Austro-Americana liner was launched in 1911.'),
    row('Brumaire', 'France', 'sub', 52, 5, 'sub', 1, 'The name Brumaire comes from the French Republican calendar.'),
  ],
]
