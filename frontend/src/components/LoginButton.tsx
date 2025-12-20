import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../services/firebase";

export default function LoginButton() {
    const login = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const token = await result.user.getIdToken();

            localStorage.setItem("token", token);
            console.log("Login successful, token stored.");
        } catch (error) {
            console.error("Login failed:", error);
        }
    };

    return (
        <button className="btn btn-dark" onClick={login}>
            Sign in with Google
        </button>
    );
}
