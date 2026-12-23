import usePageTitle from "../hooks/usePageTitle";

export default function About() {
    usePageTitle('About Us');
    return(
        <section className="mx-auto max-w-6xl px-4 py-16">
            <h1 className="text-3xl font-bold text-brand">About</h1>
            <p className="mt-3 text-stone-600">All About Information Added Here...</p>
        </section>
    )
}