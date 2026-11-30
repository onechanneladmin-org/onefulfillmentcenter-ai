/** In-house warehouse vs One Fulfillment Center comparison table. */
export default function CompareSection() {
  return (
    <section id="compare" aria-labelledby="cmp-title">
      <div className="wrap">
        <div className="sec-head">
          <div><span className="kicker">Why One Fulfillment Center</span><h2 id="cmp-title">Doing it yourself vs. <span className="accent">handing it to us</span></h2></div>
          <p>The costs and jobs that move from your team to ours.</p>
        </div>
        <div className="compare">
          <table>
            <thead><tr><th scope="col"><span className="sr">Item</span></th><th scope="col">In-house warehouse</th><th scope="col" className="us">One Fulfillment Center</th></tr></thead>
            <tbody>
              <tr><th scope="row">Lease, utilities &amp; insurance</th><td className="no">You pay every month</td><td className="us yes">Covered</td></tr>
              <tr><th scope="row">Staff, training &amp; HR</th><td className="no">Hire and manage a team</td><td className="us yes">Covered</td></tr>
              <tr><th scope="row">Amazon FBA prep &amp; labeling</th><td className="no">Your job since January 2026</td><td className="us yes">Done on our floor</td></tr>
              <tr><th scope="row">Delivery speed</th><td className="no">Limited by one location</td><td className="us yes">1–2 day ground to 99% of the US</td></tr>
              <tr><th scope="row">Carrier choice</th><td className="no">One carrier account</td><td className="us yes">Rates compared on every order</td></tr>
              <tr><th scope="row">Software</th><td className="no">Buy and connect your own WMS</td><td className="us yes">OneChannelAdmin included</td></tr>
              <tr><th scope="row">FBA, FBM, D2C &amp; B2B</th><td className="no">Separate processes</td><td className="us yes">One inventory, one team</td></tr>
            </tbody>
          </table>
        </div>
        <div className="center-cta"><a className="btn btn-primary" href="#quote">See What You Could Save</a></div>
      </div>
    </section>
  );
}
