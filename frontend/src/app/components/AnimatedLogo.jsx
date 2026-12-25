// The logo drawn as three ribbons, so each one can flow in on its own.
export default function AnimatedLogo() {
  return (
    <svg className="animatedLogo" viewBox="300 136 258 290" role="img" aria-label="FinanceFlow">
      <path
        className="ribbon ribbonTop"
        fill="#3a72e8"
        d="M309 272V215C309 175 340 145 382 145H550C541 181 517 205 483 205H400C356 205 324 234 309 272Z"
      />
      <path
        className="ribbon ribbonMiddle"
        fill="#9dbdf5"
        d="M309 348V318C309 278 340 246 382 246H511C502 281 479 305 446 305H364C334 305 314 322 309 348Z"
      />
      <path
        className="ribbon ribbonStem"
        fill="#2955ae"
        d="M309 418V350C313 322 335 305 364 305V395C364 409 355 418 341 418Z"
      />
    </svg>
  );
}
