import r from "./logo.module.css";

// The approved staircase mark and wordmark (components/exhibit/ExhibitLogo.tsx),
// with a one-time entrance: the stairs draw from bottom left to top right, the
// dot lights on the last step and pulses twice. About 1.5 seconds.
//
// The finished logo is what the server sends. A small inline script, which runs
// before the logo is first painted, starts the entrance on the first page of a
// visit. It does not run on in-site navigation, and without JavaScript or with
// reduced motion the logo is simply still.

const START = `(function(s){var e=s.previousElementSibling,k="itp-logo-seen",q=/[?&]logo=replay\\b/.test(location.search),n=true;try{n=!sessionStorage.getItem(k);sessionStorage.setItem(k,"1")}catch(x){}if(e&&(n||q))e.setAttribute("data-enter","")})(document.currentScript)`;

export default function LogoEntrance({ className, markClass, wordClass }: { className?: string; markClass?: string; wordClass?: string }) {
  return (
    <>
      <span className={`${className ?? ""} ${r.logo}`} aria-label="IdeaToPlan" role="img" suppressHydrationWarning>
        <svg className={markClass} viewBox="0 0 64 44" aria-hidden="true" focusable="false" overflow="visible">
          <defs>
            <linearGradient id="stairEnter" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#2BD9F0" /><stop offset="1" stopColor="#7FE3FF" /></linearGradient>
          </defs>
          <path className={r.stairs} pathLength={1} d="M3 40 H17 V29 H33 V18 H46" fill="none" stroke="url(#stairEnter)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle className={r.halo} cx="53" cy="11" r="5.4" fill="none" stroke="#E8D3A3" strokeWidth="1.4" />
          <circle className={r.dot} cx="53" cy="11" r="5.4" fill="#E8D3A3" />
        </svg>
        <span className={wordClass} aria-hidden="true">IdeaToPlan</span>
      </span>
      <script dangerouslySetInnerHTML={{ __html: START }} />
    </>
  );
}
