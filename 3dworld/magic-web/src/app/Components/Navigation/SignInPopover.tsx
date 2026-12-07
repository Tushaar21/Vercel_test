"use client";

import { useState } from "react";

export default function SignInPopover() {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <>
      {/* Signin Button */}
      <button
        onClick={openModal}
        className="px-4 py-2 bg-orange-400 text-white font-bold rounded hover:bg-orange-500 transition duration-500 hover:-translate-1/12 hover:shadow-[4px_6px_0px_0px_#faf9f7]">
        Sign In
      </button>

      {/* Popover / Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-11/12 max-w-96">
            <h2 className="text-2xl font-bold mb-4 text-center">Sign In</h2>

            <form className="flex flex-col gap-4">
              <input
                type="email"
                placeholder="Email"
                className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="password"
                placeholder="Password"
                className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              >
                Sign In
              </button>
            </form>

            <button
              onClick={closeModal}
              className="mt-4 text-gray-500 hover:text-gray-700 w-full text-center"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
