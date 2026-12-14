"use client";
import { useEffect } from "react";
export default function ErrorPage({ error, reset }) { useEffect(() => { console.error(error); }, [error]); return <div className="container-site flex min-h-[60vh] flex-col items-center justify-center text-center"><h1 className="text-2xl font-black">Something didn’t load correctly.</h1><p className="mt-3 text-sm text-muted">Please try again. Your order information has not been changed by this error.</p><button onClick={() => reset()} className="pizza-btn mt-6">Try again</button></div>; }
