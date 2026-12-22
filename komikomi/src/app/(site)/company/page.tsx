import Link from "next/link";
import { InnerPage } from "@/components/inner/InnerPage";
import { Rich } from "@/components/ui/Rich";
import { companyHero, companyPage as page } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";
import styles from "../legal.module.css";

export const metadata = pageMetadata({
  path: "/company",
  title: "会社概要",
  description: "月額制のホームページ制作・更新代行サービス「KOMIKOMI」の運営会社のご紹介です。",
});

export default function CompanyPage() {
  return (
    <InnerPage hero={companyHero} panelClassName={styles.panel}>
      <div className={`box ${styles.content}`}>
        <table className={styles.table}>
          <tbody>
            {page.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>
                  <Rich text={row.value} />
                </td>
              </tr>
            ))}
            <tr>
              <th scope="row">{page.contact.label}</th>
              <td>
                <Link href={page.contact.href} className={styles.link}>
                  {page.contact.link}
                </Link>
                {page.contact.after}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </InnerPage>
  );
}
