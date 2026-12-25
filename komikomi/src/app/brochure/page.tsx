import Image from "next/image";
import type { ReactNode } from "react";
import heroImage from "@/assets/images/hero-slide-man-pc.webp";
import { Rich } from "@/components/ui/Rich";
import { COMPANY, REPLY_TIME } from "@/content/facts";
import {
  assurance,
  assuranceHeading,
  compare,
  compareHeading,
  faq,
  features,
  featuresHeading,
  flow,
  flowHeading,
  hero,
  pricing,
  problem,
  problemHeading,
  problemText,
  solution,
  solutionClosingLines,
  support,
  supportHeading,
} from "@/content/home";
import { companyPage } from "@/content/legal";
import { plain } from "@/content/markers";
import { Logo } from "@/components/ui/Logo";
import { SERVICE_CATEGORY, SITE_NAME, SITE_URL } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import styles from "./brochure.module.css";

/*
 * The service brochure, laid out as A4 pages from the same copy as the site.
 * scripts/build-assets.mjs prints it to public/documents/komikomi-service-guide.pdf
 * (or open /brochure in Chrome → Print → Save as PDF, A4, margins none,
 * background graphics on).
 */

export const metadata = pageMetadata({ path: "/brochure", title: "サービス資料", noindex: true });

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
const TOTAL_PAGES = 7;

function Sheet({ page, title, label, children }: { page: number; title?: string; label?: string; children: ReactNode }) {
  return (
    <section className={styles.sheet}>
      {title && (
        <header className={styles.sheetHead}>
          <p className={styles.sheetLabel} aria-hidden="true">
            {label}
          </p>
          <h2 className={styles.sheetTitle}>{title}</h2>
        </header>
      )}
      <div className={styles.sheetBody}>{children}</div>
      <footer className={styles.sheetFoot}>
        <span>
          {SITE_NAME}｜サービス資料
        </span>
        <span>
          {page} / {TOTAL_PAGES}
        </span>
      </footer>
    </section>
  );
}

function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className={styles.subTitle}>{children}</h3>;
}

export default function BrochurePage() {
  return (
    <main className={styles.doc}>
      {/* 1. Cover */}
      <section className={`${styles.sheet} ${styles.cover}`}>
        <div className={styles.coverTop}>
          <p className={styles.coverLabel}>SERVICE GUIDE</p>
          <Logo className={styles.coverLogo} sizes="1200px" loading="eager" />
          <p className={styles.coverCategory}>{SERVICE_CATEGORY}</p>
        </div>
        <h1 className={styles.coverTitle}>
          {hero.title.map((phrases) => (
            <span key={phrases.join("")}>{phrases.join("")}</span>
          ))}
        </h1>
        <div className={styles.coverVisual}>
          <div className={styles.coverTiltBack} />
          <div className={styles.coverTiltFront} />
          <Image src={heroImage} alt="" className={styles.coverImage} sizes="600px" loading="eager" />
        </div>
        <dl className={styles.coverPrices}>
          {hero.prices.map((price) => (
            <div key={price.label}>
              <dt>{price.label}</dt>
              <dd>{price.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.coverNote}>
          {hero.notes.map((note) => (
            <span key={note}>
              <Rich text={note} />
            </span>
          ))}
        </p>
        <p className={styles.coverUrl}>{SITE_HOST}</p>
      </section>

      {/* 2. About */}
      <Sheet page={2} label="ABOUT" title="KOMIKOMIについて">
        <SubTitle>{problemHeading}</SubTitle>
        <ul className={styles.problems}>
          {problem.items.map((item) => (
            <li key={item.icon}>{problemText(item)}</li>
          ))}
        </ul>
        <div className={styles.solution}>
          <p className={styles.solutionTitle}>
            そのお悩み、<strong>{solution.heading.brand}</strong>にお任せください
          </p>
          <p className={styles.text}>{solution.body}</p>
          <p className={styles.solutionClosing}>{solutionClosingLines.join("")}</p>
        </div>
        <SubTitle>{supportHeading}</SubTitle>
        <ul className={styles.supportGrid}>
          {support.items.map((item) => (
            <li key={item.number}>
              <div className={styles.supportHead}>
                <span className={styles.supportNumber}>{item.number}</span>
                <span className={styles.supportIcon}>
                  <Image src={item.icon} alt="" width={30} height={30} loading="eager" />
                </span>
              </div>
              <p className={styles.supportTitle}>{item.title.join("")}</p>
              <p className={styles.small}>{item.body}</p>
            </li>
          ))}
        </ul>
      </Sheet>

      {/* 3. Features and comparison */}
      <Sheet page={3} label="FEATURE" title={featuresHeading}>
        <ul className={styles.features}>
          {features.items.map((item) => (
            <li key={item.number}>
              <Image src={item.image} alt="" className={styles.featureImage} sizes="200px" loading="eager" />
              <div>
                <p className={styles.featurePoint}>POINT {item.number}</p>
                <p className={styles.featureTitle}>{item.title.join("")}</p>
                <p className={styles.small}>{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <SubTitle>{compareHeading}</SubTitle>
        <table className={styles.compare}>
          <thead>
            <tr>
              <td />
              {compare.columns.map((column, index) => (
                <th key={column.name} scope="col" className={index === compare.columns.length - 1 ? styles.ours : ""}>
                  {column.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.values.map((value, index) => (
                  <td key={compare.columns[index].name} className={index === compare.columns.length - 1 ? styles.ours : ""}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.notes}>
          {compare.notes.map((note) => (
            <span key={note}>
              <Rich text={note} />
            </span>
          ))}
        </p>
      </Sheet>

      {/* 4. Prices */}
      <Sheet page={4} label="PRICE" title="料金プランと費用の目安">
        <p className={styles.text}>{pricing.intro.join("")}</p>
        <ul className={styles.plans}>
          {pricing.plans.map((plan) => (
            <li key={plan.name}>
              <div className={styles.planHead}>
                <p className={styles.planName}>{plan.name}</p>
                <p className={styles.planAudience}>{plan.audience}</p>
              </div>
              <div className={styles.planBody}>
                <p className={styles.planPrice}>{plan.price}</p>
                {plan.priceNote && <p className={styles.planPriceNote}>{plan.priceNote}</p>}
                <ul className={styles.checks}>
                  {plan.items.map((item) => (
                    <li key={plain(item.text)}>
                      <Rich text={item.text} />
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.monthly}>
          <div className={styles.monthlyHead}>
            <p>{pricing.monthly.title}</p>
            <p className={styles.monthlyPrice}>{pricing.monthly.price}</p>
          </div>
          <div className={styles.monthlyBody}>
            <div>
              <p className={styles.monthlyLabel}>{pricing.monthly.includedTitle}</p>
              <ul className={styles.checks}>
                {pricing.monthly.included.map((text) => (
                  <li key={plain(text)}>
                    <Rich text={text} />
                  </li>
                ))}
              </ul>
              <p className={styles.small}>
                <Rich text={`${pricing.monthly.scopeTitle}：${pricing.monthly.scope}`} />
              </p>
            </div>
            <div>
              <p className={styles.monthlyLabel}>{pricing.monthly.extraTitle}</p>
              <ul className={styles.dots}>
                {pricing.monthly.extra.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className={styles.example}>
          <p className={styles.exampleTitle}>{pricing.example.title.join("")}</p>
          <div className={styles.exampleRow}>
            <div>
              <p className={styles.exampleLabel}>{pricing.example.initialLabel}</p>
              <p className={styles.exampleValue}>{pricing.example.initial}</p>
              <p className={styles.small}>{pricing.example.initialDetail}</p>
            </div>
            <p className={styles.examplePlus}>＋</p>
            <div>
              <p className={styles.exampleLabel}>{pricing.example.monthlyLabel}</p>
              <p className={styles.exampleValue}>{pricing.example.monthly}</p>
            </div>
          </div>
        </div>
        <p className={styles.notes}>
          {pricing.notes.map((note) => (
            <span key={note}>
              <Rich text={note} />
            </span>
          ))}
        </p>
      </Sheet>

      {/* 5. Terms and flow */}
      <Sheet page={5} label="FLOW" title="ご契約について・ご利用の流れ">
        <SubTitle>{assuranceHeading}</SubTitle>
        <ul className={styles.terms}>
          {assurance.items.map((item) => (
            <li key={item.title}>
              <p className={styles.termTitle}>{item.title}</p>
              <p className={styles.small}>
                <Rich text={item.body} />
              </p>
            </li>
          ))}
        </ul>
        <SubTitle>{flowHeading}</SubTitle>
        <ol className={styles.flow}>
          {flow.steps.map((step) => (
            <li key={step.number}>
              <div className={styles.flowBadge}>
                <span>{`STEP${step.number}`}</span>
                <Image src={step.icon} alt="" width={34} height={34} loading="eager" />
              </div>
              <div>
                <p className={styles.flowTitle}>{step.title}</p>
                <p className={styles.small}>
                  <Rich text={step.lines.join("")} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Sheet>

      {/* 6. FAQ */}
      <Sheet page={6} label="FAQ" title={faq.heading}>
        <dl className={styles.faq}>
          {faq.items.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>
                <Rich text={item.answer} />
              </dd>
            </div>
          ))}
        </dl>
      </Sheet>

      {/* 7. Contact and company */}
      <Sheet page={7} label="CONTACT" title={`お問い合わせ・${companyPage.heading}`}>
        <div className={styles.contact}>
          <p className={styles.contactTitle}>ホームページのこと、まずはお気軽にご相談ください</p>
          <p className={styles.text}>
            お見積もりやご質問は、ホームページのお問い合わせフォームから承ります。{REPLY_TIME}に、担当者よりご連絡いたします。
          </p>
          <p className={styles.contactUrl}>{`${SITE_HOST}/contact`}</p>
        </div>
        <SubTitle>{companyPage.heading}</SubTitle>
        <table className={styles.company}>
          <tbody>
            {companyPage.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>
                  <Rich text={row.value} />
                </td>
              </tr>
            ))}
            <tr>
              <th scope="row">ホームページ</th>
              <td>{SITE_HOST}</td>
            </tr>
          </tbody>
        </table>
        <Logo className={styles.closingLogo} sizes="1000px" loading="eager" />
        {COMPANY.name && <p className={styles.small}>{`運営：${COMPANY.name}`}</p>}
      </Sheet>
    </main>
  );
}
