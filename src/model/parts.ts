import { isElectric, type Watch } from "./catalog.ts";
export const modes = ["Assembled", "Exploded", "Movement"] as const;
export type Mode = (typeof modes)[number];
export type Part = {
  id: string;
  name: string;
  info: string;
  required: boolean;
};
function part(id: string, name: string, info: string, required = true): Part {
  return { id, name, info, required };
}
export function movementParts(w: Watch) {
  if (w.drive === "Unknown") return [];
  const digital = w.drive === "Digital";
  if (isElectric(w))
    return [
      w.drive === "Solar"
        ? part(
            "cell",
            "Rechargeable cell",
            "A light-sensitive panel converts light into electricity. The cell stores this charge so the watch can run in darkness.",
          )
        : part(
            "cell",
            "Battery",
            "The cell supplies a small, steady current to the oscillator and the control circuit.",
          ),
      part(
        "crystal",
        "Quartz crystal",
        "An electrical signal makes a tuning-fork-shaped quartz crystal vibrate, typically 32,768 times each second.",
      ),
      part(
        "chip",
        "Integrated circuit",
        "A series of electronic dividers counts the vibrations. Fifteen divisions by two turn 32,768 oscillations into one timing signal per second.",
      ),
      ...(digital
        ? [
            part(
              "driver",
              "LCD driver",
              "The driver changes the voltage across particular liquid-crystal segments. Polarizing filters make those segments appear dark to form digits.",
            ),
            part(
              "contacts",
              "Switch contacts",
              "Side buttons close these contacts to change mode or set the time. Timekeeping continues without the buttons.",
              false,
            ),
          ]
        : [
            part(
              "coil",
              "Step motor",
              "An electric pulse passes through the copper coil. Its magnetic field turns a small permanent magnet, advancing the gear train by one step.",
            ),
            part(
              "train",
              "Gear train",
              "Each pair of gears changes the speed of rotation. The minute hand makes one turn an hour, while the hour hand takes twelve hours.",
            ),
          ]),
    ];
  return [
    ...(w.drive === "Automatic"
      ? [
          part(
            "rotor",
            "Winding rotor",
            "Wrist movements swing this weighted rotor. Reversing gears transmit the rotation to wind the mainspring. The stored energy can keep the watch running if the rotor is removed.",
            false,
          ),
        ]
      : []),
    part(
      "barrel",
      "Mainspring barrel",
      w.drive === "Manual"
        ? "Turn the crown to wind the coiled mainspring. As the spring relaxes, it turns the toothed barrel and powers the watch."
        : "Inside the barrel, a tightly wound strip of metal stores energy. As it slowly unwinds, the barrel turns the first gear.",
    ),
    part(
      "train",
      "Gear train",
      "Meshing wheels and pinions carry power across the movement. Their ratios convert the slow rotation of the barrel into the different speeds needed by the hands.",
    ),
    part(
      "escape",
      "Escapement",
      "The escapement locks and releases the gear train in tiny steps. Each release transfers a small impulse to keep the balance swinging.",
    ),
    part(
      "balance",
      "Balance wheel",
      "The balance wheel oscillates against a fine hairspring. Its steady rhythm regulates the escapement and sets the pace of the hands.",
    ),
  ];
}
export function outerParts(w: Watch) {
  return [
    ...(w.style === "digital"
      ? []
      : [
          part(
            "hands",
            "Hands",
            "The hands sit on nested shafts, so each rotates at a different speed. Removing them leaves the movement running.",
            false,
          ),
        ]),
    part(
      "dial",
      w.style === "digital" ? "LCD panel" : "Dial and bezel",
      w.style === "digital"
        ? "The panel forms the time from electrically controlled segments. The circuit keeps counting with the panel removed."
        : "The dial provides the time scale. A bezel holds or surrounds the crystal above it.",
      false,
    ),
    part(
      "body",
      "Case and crown",
      "The case protects the mechanism. External controls let you adjust the time without opening the case.",
      false,
    ),
    part(
      "engine",
      "Movement",
      "This is the timekeeping assembly. Open Movement to inspect its individual components.",
    ),
    part(
      "back",
      "Caseback",
      "The back closes the case against dust and moisture. Removing it exposes the movement without stopping it.",
      false,
    ),
    part(
      "band",
      "Strap",
      "The strap or bracelet secures the watch to your wrist. Its material has no effect on timekeeping.",
      false,
    ),
  ];
}
export const runs = (w: Watch, removed: string[]) =>
  ![...outerParts(w), ...movementParts(w)].some(
    (p) => p.required && removed.includes(p.id),
  );
