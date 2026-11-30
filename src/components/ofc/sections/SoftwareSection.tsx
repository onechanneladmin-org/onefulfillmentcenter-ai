/** OneChannelAdmin section with the live order timeline and channel stock sync demos (driven by useHomeEffects). */
export default function SoftwareSection() {
  return (
    <section className="soft2" id="software" aria-labelledby="soft-title">
      <div className="wrap">
        <header className="s2-head">
          <p className="s2-eyebrow">OneChannelAdmin</p>
          <h2 id="soft-title">The software behind every shipment</h2>
          <p className="s2-intro">Our floor runs on OneChannelAdmin, an AI-powered ERP and warehouse system from the same company behind One Fulfillment Center. Every client gets the same login we use, so you see exactly what we see.</p>
        </header>
    
        {/* 01 live orders */}
        <article className="cap">
          <div className="cap-text">
            <span className="cap-n">01</span>
            <h3>Track every order as it moves</h3>
            <p>One real-time view of every order, from the moment it lands from a channel to delivery. Each order is routed to the best warehouse automatically, and anything at risk of missing its ship time is flagged.</p>
            <dl className="spec">
              <div><dt>Routing</dt><dd>Nearest or best-suited warehouse, by your rules</dd></div>
              <div><dt>Splits</dt><dd>Ship one order from more than one location</dd></div>
              <div><dt>Alerts</dt><dd>SLA warnings before an order runs late</dd></div>
            </dl>
          </div>
          <div className="ui ui-order">
            <div className="ui-top"><span className="ui-ch" data-icon="amazon"></span><div><b>Order 48217</b><small>Amazon · 2 items</small></div><span className="chip" id="ord-chip">Processing</span></div>
            <ol className="tl" id="tl">
              <li><time>09:14</time><span>Imported from Amazon</span></li>
              <li><time>09:14</time><span>Routed to nearest warehouse</span></li>
              <li><time>09:52</time><span>Picked, bin A-14-03, scan verified</span></li>
              <li><time>10:06</time><span>Packed, 2.1 lb, box 12×9×4</span></li>
              <li><time>10:07</time><span>Label printed, UPS Ground</span></li>
              <li><time>10:07</time><span>Shipping status synced to Amazon</span></li>
            </ol>
            <p className="ui-foot">Sample data</p>
          </div>
        </article>
    
        {/* 02 marketplace sync */}
        <article className="cap">
          <div className="cap-text">
            <span className="cap-n">02</span>
            <h3>One stock count on every marketplace</h3>
            <p>Sell a unit anywhere and the new count goes out to every channel. Orders import continuously, listings and prices update in bulk, and a failed sync is retried on its own.</p>
            <dl className="spec">
              <div><dt>Channels</dt><dd>Amazon, Walmart, eBay, Shopify, Shopify Plus, Etsy, Wayfair</dd></div>
              <div><dt>Updates</dt><dd>Stock after every sale and every receipt</dd></div>
              <div><dt>Safety net</dt><dd>Auto-retry, error queue and a full sync log</dd></div>
            </dl>
          </div>
          <div className="ui ui-sync">
            <div className="ui-top"><div><b>TRAIL-BOTTLE-32</b><small>Stock by channel</small></div><span className="big-n" id="s2-stock">1,240</span></div>
            <table className="st-table">
              <thead><tr><th scope="col">Channel</th><th scope="col">Listed</th><th scope="col">Status</th></tr></thead>
              <tbody id="s2-rows"></tbody>
            </table>
            <div className="log" id="s2-log" aria-hidden="true"></div>
            <p className="ui-foot">Sample data</p>
          </div>
        </article>
    
        {/* 03 AI replenishment */}
        <article className="cap">
          <div className="cap-text">
            <span className="cap-n">03</span>
            <h3>Know what to reorder, and when</h3>
            <p>OneChannelAdmin forecasts demand from your sales history, sets safety stock and reorder points for each SKU, and drafts the purchase order before you run short.</p>
            <dl className="spec">
              <div><dt>Forecast</dt><dd>AI demand prediction per SKU</dd></div>
              <div><dt>Thresholds</dt><dd>Safety stock and reorder points set automatically</dd></div>
              <div><dt>Action</dt><dd>Purchase orders raised from live reorder points</dd></div>
            </dl>
          </div>
          <div className="ui ui-plan">
            <div className="ui-top"><div><b>Reorder plan</b><small>Next 8 weeks</small></div><span className="chip chip-warn">Reorder by week 3</span></div>
            <svg className="plan" viewBox="0 0 400 170" role="img" aria-label="Chart: stock on hand falls below the reorder point in week 3; the forecast shows demand rising">
              <g className="ax"><path d="M40 20V140H392" /><path className="gl" d="M40 60H392M40 100H392" /></g>
              <g className="lbl"><text x="34" y="24" textAnchor="end">1.5k</text><text x="34" y="64" textAnchor="end">1k</text><text x="34" y="104" textAnchor="end">500</text><text x="34" y="144" textAnchor="end">0</text>
              <text x="40" y="160">W1</text><text x="128" y="160">W3</text><text x="216" y="160">W5</text><text x="304" y="160">W7</text></g>
              <path className="rop" d="M40 96H392" /><text className="rop-t" x="46" y="111">Reorder point</text>
              <path className="stock" d="M40 40 L84 56 L128 98 L172 120 L216 134" />
              <path className="po" d="M216 134 L216 44 L260 62 L304 82 L348 102 L392 118" />
              <circle className="mk" cx="128" cy="98" r="5" />
              <g className="lgd"><path d="M250 14h16" style={{ stroke: "#121826", strokeWidth: "2.5" }} /><text x="270" y="18">On hand</text><path d="M320 14h16" style={{ stroke: "#D9541A", strokeWidth: "2.5" }} /><text x="340" y="18">After PO</text></g>
            </svg>
            <table className="po-table">
              <thead><tr><th scope="col">SKU</th><th scope="col">On hand</th><th scope="col">30-day forecast</th><th scope="col">Suggested</th></tr></thead>
              <tbody>
                <tr><td>TRAIL-BOTTLE-32</td><td>1,240</td><td>1,610</td><td><b>480</b></td></tr>
                <tr><td>TRAIL-BOTTLE-24</td><td>860</td><td>720</td><td>0</td></tr>
                <tr><td>LID-SPORT-BLK</td><td>310</td><td>540</td><td><b>300</b></td></tr>
              </tbody>
            </table>
            <p className="ui-foot">Sample data · draft PO ready for review</p>
          </div>
        </article>
    
        {/* module index */}
        <div className="modules">
          <div className="mod-head">
            <h3>Everything else in OneChannelAdmin</h3>
            <div className="mod-cta"><a className="btn btn-outline" href="https://onechanneladmin.com/" target="_blank" rel="noopener">Explore OneChannelAdmin</a><a className="btn btn-primary" href="#quote">Get a Free Quote</a></div>
          </div>
          <dl className="mod-list">
            <div><dt>Warehouse (WMS)</dt><dd>Directed picking, barcode scanning, bin locations</dd></div>
            <div><dt>Order management</dt><dd>Bulk actions, triggers and per-channel rules</dd></div>
            <div><dt>AI repricing</dt><dd>Rule-based and AI pricing with floor and ceiling</dd></div>
            <div><dt>AI product data</dt><dd>Enrich and syndicate listings with AI PIM</dd></div>
            <div><dt>AI analytics</dt><dd>Business intelligence and profitability</dd></div>
            <div><dt>Digital shelf</dt><dd>Share of search, pricing and content checks</dd></div>
            <div><dt>Purchasing</dt><dd>Suppliers and purchase orders</dd></div>
            <div><dt>Accounting</dt><dd>Fees, payouts, refunds and P&amp;L</dd></div>
            <div><dt>Returns &amp; RMA</dt><dd>Exchanges, inspections and warranty</dd></div>
            <div><dt>B2B portal</dt><dd>Wholesale ordering with contract pricing</dd></div>
            <div><dt>RFID</dt><dd>Inventory tracking from handheld and fixed readers</dd></div>
            <div><dt>MAP monitoring</dt><dd>Violation alerts and escalation</dd></div>
            <div><dt>3PL tools</dt><dd>Client portal and automated billing</dd></div>
            <div><dt>CRM &amp; POS</dt><dd>Customers, retail POS and dealer locator</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
