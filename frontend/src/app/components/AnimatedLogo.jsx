// The logo drawn as three ribbons. They flow in on the sign-in pages.
export default function AnimatedLogo({ label }) {
  return (
    <svg className="animatedLogo" viewBox="300 136 258 290" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path
        className="ribbon ribbonTop"
        fill="#1f5c4c"
        d="M309 272V215C309 175 340 145 382 145H550C541 181 517 205 483 205H400C356 205 324 234 309 272Z"
      />
      <path
        className="ribbon ribbonMiddle"
        fill="#a3c4b8"
        d="M309 348V318C309 278 340 246 382 246H511C502 281 479 305 446 305H364C334 305 314 322 309 348Z"
      />
      <path
        className="ribbon ribbonStem"
        fill="#174539"
        d="M309 418V350C313 322 335 305 364 305V395C364 409 355 418 341 418Z"
      />
    </svg>
  );
}
