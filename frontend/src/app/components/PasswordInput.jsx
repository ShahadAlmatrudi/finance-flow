import { useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";

// A password field with a button that shows what was typed.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="passwordField">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={props.id}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
      </button>
    </div>
  );
}
