import { SoundButton } from "./components/SoundButton.tsx";
import { TitleScreen } from "./screens/title/TitleScreen.tsx";

const LAUNCH_KEY = "bliep-lanceer";

function launchInClassicGame(pilotId: string) {
  try {
    sessionStorage.setItem(LAUNCH_KEY, pilotId);
  } catch {}
  location.assign(import.meta.env.BASE_URL);
}

export function App() {
  return (
    <>
      <TitleScreen onLaunch={launchInClassicGame} />
      <SoundButton className="mute" />
    </>
  );
}
