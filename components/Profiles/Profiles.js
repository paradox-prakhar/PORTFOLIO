import { SOCIAL_LINKS } from "../../constants";
import { Icon } from "@/components/Icons";
import styles from "./Profiles.module.scss";

const Profiles = () => {
  return (
    <div className={styles.profile}>
      {SOCIAL_LINKS &&
        SOCIAL_LINKS.map(({ name, url }) => {
          const isMail = name === "mail";
          const label =
            isMail
              ? "Send Email (007prakharraj@gmail.com)"
              : name === "twitter"
              ? "X (Twitter)"
              : name.charAt(0).toUpperCase() + name.slice(1);

          return (
            <a
              href={url}
              key={name}
              className="link"
              rel={isMail ? undefined : "noreferrer"}
              target={isMail ? undefined : "_blank"}
              aria-label={label}
              title={label}
            >
              <Icon name={name} />
            </a>
          );
        })}
    </div>
  );
};

export default Profiles;
