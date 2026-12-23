export const lookOf = <Look>(looks: Readonly<Record<string, Look>>, id: string): Look => {
  const look = looks[id];
  if (look === undefined) {
    throw new Error(`Nothing shows how "${id}" looks.`);
  }
  return look;
};
