import { LiveOrder } from "./live-order";
import styles from "./live-order.module.css";

/** Sites, lojas e sistemas mostrados funcionando: um pedido passa pelos três. */
export function Services() {
  return (
    <section id="servicos" aria-label="Serviços" className={styles.section}>
      <LiveOrder />
    </section>
  );
}
