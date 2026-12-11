const DEFAULT_INTRO = "Our floor is set up for how each of these product types ships.";

/** Industries grid. */
export default function IndustriesSection({ intro = DEFAULT_INTRO }: { intro?: string }) {
  return (
    <section id="industries" aria-labelledby="ind-title">
      <div className="wrap">
        <div className="sec-head">
          <div><span className="kicker">Industries</span><h2 id="ind-title">From apparel to <span className="accent">building supplies</span></h2></div>
          <p>Our floor is set up for how each of these product types ships.</p>
        </div>
        <div className="ind-grid">
          <article className="ind"><img width={92} height={92} src="/assets/img/home/industries/apparel-building.png" alt="" loading="lazy" /><div><h3>Apparel</h3><p>Each size and color stored and scanned as its own SKU.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-arts.png" alt="" loading="lazy" /><div><h3>Arts &amp; Crafts</h3><p>Small parts in labeled bins, and kits assembled to order.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-auto.png" alt="" loading="lazy" /><div><h3>Auto Parts</h3><p>SKU tracking for large parts catalogs, plus dealer and wholesale orders.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-beauty.png" alt="" loading="lazy" /><div><h3>Beauty &amp; Cosmetics</h3><p>Protective packing, tracked expiry dates and inspected returns.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-building.png" alt="" loading="lazy" /><div><h3>Building Supplies</h3><p>Pallet storage and LTL or FTL freight for heavy, bulky goods.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-camping.png" alt="" loading="lazy" /><div><h3>Outdoor &amp; Hunting</h3><p>Stock held in more than one warehouse ahead of peak season.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-consumer.png" alt="" loading="lazy" /><div><h3>Consumer Goods</h3><p>Real-time counts for products with a short shelf life.</p></div></article>
          <article className="ind"><img width={84} height={84} src="/assets/img/home/industries/icon-dental.png" alt="" loading="lazy" /><div><h3>Dental &amp; Medical</h3><p>Specialized equipment and supplies where delivery timing matters.</p></div></article>
        </div>
      </div>
    </section>
  );
}
