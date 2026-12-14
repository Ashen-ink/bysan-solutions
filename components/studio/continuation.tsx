import { grotesk } from "./fonts";
import Orbit from "./orbit";
import Editions from "./editions";
import { StudioFooter } from "./chrome";
import "./studio.css";
import "./continuation.css";

export default function HomeContinuation() {
  return (
    <div className={`studio studio-continuation ${grotesk.variable}`}>
      <Orbit />
      <Editions />
      <StudioFooter />
    </div>
  );
}
