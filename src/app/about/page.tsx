import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Channels } from "@/components/Shared";
import { bookList, journey } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Johnnie L. Watlington, MBA: author, Christian truth advocate and financial educator, born in Yanceyville, North Carolina, and living in Delaware.",
};

export default function AboutPage() {
  return (
    <>
      <section className="about about--page" aria-labelledby="about-title">
        <div className="wrap about__grid">
          <div className="about__portrait">
            <div className="arch">
              <Image
                src="/img/johnnie-watlington.jpg"
                alt="Portrait of Johnnie L. Watlington"
                width={622}
                height={481}
                sizes="(max-width: 900px) 340px, 420px"
                priority
              />
            </div>
          </div>
          <div className="about__copy">
            <h1 id="about-title" className="about__title">
              About Johnnie
            </h1>
            <p className="about__lead">
              Johnnie L. Watlington, MBA, is an author, Christian truth advocate and financial educator devoted to calling
              the modern church back to the uncompromised Word of God. He writes with conviction and reverence for
              biblical truth.
            </p>
            <p>
              Born in Yanceyville, North Carolina, and now living in Delaware, Johnnie graduated from Dobbins High School
              and holds an MBA. His background in finance and leadership equips him to speak to spiritual accountability
              and to the economic pressures families face today.
            </p>
            <p>
              His passion for truth was forged by witnessing a church that stays silent on sin and injustice. His writing
              confronts these issues while anchoring readers in hope through repentance and obedience to God’s
              standards. A devoted husband, father and grandfather, he is active at Calvary Baptist Church.
            </p>
            <p>
              His books include{" "}
              {bookList.map((b) => (
                <span key={b.id}>
                  <Link className="textlink" href={`/books/${b.slug}`}>
                    {b.title}
                  </Link>
                  ,{" "}
                </span>
              ))}
              and <em>Invest Your First Hundred Dollars</em>.
            </p>

            <h2 className="road__title">The road from Yanceyville</h2>
            <ol className="road">
              {journey.map((j) => (
                <li key={j.place}>
                  <strong>{j.place}</strong>
                  <span>{j.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="connect" aria-labelledby="connect-title">
        <div className="wrap connect__grid">
          <div>
            <h2 id="connect-title" className="connect__title">
              Follow his work
            </h2>
            <p>
              Invite Johnnie to speak or request an interview on the <Link className="textlink" href="/contact">contact page</Link>.
            </p>
          </div>
          <Channels />
        </div>
      </section>
    </>
  );
}
