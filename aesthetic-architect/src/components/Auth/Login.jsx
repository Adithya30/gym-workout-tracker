import React from 'react';
import { auth } from '../../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { motion } from 'framer-motion';

const Login = () => {
    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Error signing in with Google", error);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-white p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md p-8 bg-card rounded-2xl shadow-lg border border-gray-800 text-center"
            >
                <h1 className="text-4xl font-black italic tracking-tighter mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                    AESTHETIC ARCHITECT
                </h1>
                <p className="text-gray-400 mb-8 font-light tracking-wide">
                    Forge Your Legacy.
                </p>

                <button
                    onClick={signInWithGoogle}
                    className="w-full py-4 px-6 bg-accent1 hover:bg-blue-600 text-white font-bold uppercase tracking-wider rounded-lg transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                >
                    Enter the Forge
                </button>
            </motion.div>
        </div>
    );
};

export default Login;
