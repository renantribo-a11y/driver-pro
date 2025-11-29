export const CAR_BRANDS = [
  "Chevrolet",
  "Fiat",
  "Volkswagen",
  "Hyundai",
  "Toyota",
  "Renault",
  "Honda",
  "Jeep",
  "Nissan",
  "Ford",
  "BYD",
  "Caoa Chery",
  "Citroën",
  "Peugeot",
  "Outra"
];

export const CAR_MODELS: Record<string, string[]> = {
  "Chevrolet": ["Onix", "Onix Plus", "Tracker", "Spin", "Montana", "Cruze", "Cobalt", "Prisma"],
  "Fiat": ["Argo", "Cronos", "Mobi", "Pulse", "Fastback", "Toro", "Uno", "Siena", "Grand Siena"],
  "Volkswagen": ["Polo", "Virtus", "T-Cross", "Nivus", "Gol", "Voyage", "Saveiro", "Fox", "Up!"],
  "Hyundai": ["HB20", "HB20S", "Creta", "Tucson", "i30"],
  "Toyota": ["Yaris Hatch", "Yaris Sedan", "Corolla", "Corolla Cross", "Etios Hatch", "Etios Sedan"],
  "Renault": ["Kwid", "Sandero", "Logan", "Duster", "Captur", "Stepway", "Oroch"],
  "Honda": ["City Hatch", "City Sedan", "HR-V", "Fit", "WR-V", "Civic"],
  "Jeep": ["Renegade", "Compass", "Commander"],
  "Nissan": ["Kicks", "Versa", "Sentra", "March", "V-Drive"],
  "Ford": ["Ka", "Ka Sedan", "EcoSport", "Fiesta"],
  "BYD": ["Dolphin", "Dolphin Mini", "Yuan Plus", "Seal", "Song Plus"],
  "Caoa Chery": ["Tiggo 5x", "Tiggo 7", "Tiggo 8", "Arrizo 6", "iCar"],
  "Citroën": ["C3", "C3 Aircross", "C4 Cactus"],
  "Peugeot": ["208", "2008", "3008"],
  "Outra": ["Outro Modelo"]
};

export const getYears = () => {
  const currentYear = new Date().getFullYear() + 1;
  const years = [];
  for (let i = currentYear; i >= 2010; i--) {
    years.push(i);
  }
  return years;
};