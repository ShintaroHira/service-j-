import { Appear } from "@/components/ui/Appear";
import { Rich } from "@/components/ui/Rich";
import { compare } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Compare.module.css";

/** KOMIKOMI next to the usual alternatives (its own column is the last one). */
export function Compare() {
  const ours = compare.columns.length - 1;

  return (
    <section id="compare" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={compare.label} heading={compare.heading} />
        <p className={`text t-body ${styles.lead}`}>{compare.lead}</p>
        <Appear className={`box ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <td className={styles.corner} />
                {compare.columns.map((column, index) => (
                  <th key={column} scope="col" className={index === ours ? styles.oursHead : styles.otherHead}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className={styles.rowHead}>
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={compare.columns[index]}
                      data-label={compare.columns[index]}
                      className={index === ours ? styles.oursCell : styles.otherCell}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Appear>
        <div className={`box ${styles.notes}`}>
          {compare.notes.map((note) => (
            <p key={note} className={styles.note}>
              <Rich text={note} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
