"use client";

import CountUp from "react-countup";

const stats = [
    {
      num: 4,
      text: "Years Of Experience"
    },
    {
      num: 107,
      text: "Projects Completed"
    },
    {
      num: 12,
      text: "Technology Expertise"
    },
    {
      num: 1013,
      text: "Code Commits"
    },
];

const Stats = () => {
  return (
    <section className="pt-4 pb-12 xl:pt-0 xl:pb-0">
      <div className="container mx-auto">
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-x-4 gap-y-6 sm:max-w-2xl sm:grid-cols-2 sm:gap-6 md:grid-cols-4 xl:max-w-none">
          {stats.map((item, index) => {
            return (
              <div
                className="flex min-w-0 items-center justify-center gap-1 text-center sm:justify-start sm:text-left"
                key={index}
              >
                <CountUp
                  end={item.num}
                  duration={3}
                  delay={1}
                  className="text-3xl font-extrabold sm:text-4xl xl:text-6xl"
                />
                <p
                  className={`${
                    item.text.length < 15 ? "max-w-[100px]" : "max-w-[150px]"
                  } leading-tight sm:leading-tight md:leading-snug text-white/80`}>
                  {item.text.trim()}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Stats
