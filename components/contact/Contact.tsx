"use client";
import { useState } from "react";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { site } from "@/data/site-config";
import { BrutalButton, Letters } from "@/components/ui";
export default function Contact() {
  const [notice, setNotice] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setNotice("Email copied.");
    } catch {
      setNotice("Select the address above to copy it.");
    }
  }
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <h2 className="display" aria-label="Let's build something">
          {["Let’s", "Build", "Something"].map((s) => (
            <span key={s}>
              <Letters text={s} />{" "}
            </span>
          ))}
        </h2>
        <div className="contact-grid">
          <div>
            <div className="email">
              <a href={"mailto:" + site.email}>{site.email}</a>
              <button
                className="btn lift"
                aria-label="Copy email address"
                onClick={copy}
              >
                <Copy size={21} />
              </button>
            </div>
            <p role="status" className="min-h-10 mt-2">
              {notice}
            </p>
            <div className="actions">
              {Object.entries(site.socials).map(([s, url]) => (
                <BrutalButton key={s} href={url}>
                  {s}
                  <ArrowUpRight size={19} />
                </BrutalButton>
              ))}
            </div>
          </div>
          <form
            className="card white"
            action={"mailto:" + site.email}
            encType="text/plain"
            method="post"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const name = String(data.get("name"));
              location.href =
                "mailto:" +
                site.email +
                "?subject=" +
                encodeURIComponent("Portfolio enquiry from " + name) +
                "&body=" +
                encodeURIComponent(
                  data.get("message") +
                    "\n\n" +
                    name +
                    "\n" +
                    data.get("email"),
                );
              setNotice(
                "Send the draft in your email app, or copy my address above.",
              );
            }}
          >
            <label>
              Name
              <input required autoComplete="name" name="name" maxLength={80} />
            </label>
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                name="email"
                maxLength={180}
              />
            </label>
            <label>
              Message
              <textarea required name="message" rows={4} maxLength={1200} />
            </label>
            <button className="btn lift yellow" type="submit">
              Open email draft <Mail size={20} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
