export interface Pilot {
  id: string;
  name: string;
  robot: number;
}

export interface PilotList {
  active: string | null;
  list: Pilot[];
}
