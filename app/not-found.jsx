import Photoo from "@/components/Photoo";
export default function notFound() {
  return (
    <section className="flex justify-center items-center">
      <div>
        <div className="lg:w-[498px] w-[300px] mx-auto">
          <Photoo />
        </div>
          <h1 className="lg:text-9xl text-3xl font-extrabold mt-10">
            <span className="text-[#00E187]">404</span> PAGE NOT FOUND
          </h1>
      </div>
    </section>
  );
}
