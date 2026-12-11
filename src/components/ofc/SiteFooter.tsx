import NewsletterForm from "./NewsletterForm";
import "@/styles/ofc-site.css";

/** Site footer from the One Fulfillment Center design reference: newsletter, brand + contact, service links, social. */
export default function SiteFooter() {
  return (
    <div className="ofc ofc-c">
      <footer>
        <div className="wrap">
          <div className="news">
            <div><h2 id="news-title">Not ready yet? Get fulfillment tips by email</h2><p>Amazon policy changes, shipping updates and cost-saving ideas. Unsubscribe any time.</p></div>
            <NewsletterForm />
      
          </div>
          <div className="foot-grid">
            <div className="foot-brand">
              <img width={892} height={190} src="/assets/img/logo/onefulfillcenter-logo-white-text.svg" alt="One Fulfillment Center" loading="lazy" />
              <p>Next generation fulfillment for brands, retailers and Amazon sellers, powered by OneChannelAdmin AI: warehousing, FBA prep, FBM, B2B and B2C orders, returns and shipping.</p>
              <div className="contact-lines">
                <a className="link" href="tel:+18888150306" style={{ justifySelf: "start" }}>+1-888-815-0306</a>
                <a className="link" href="mailto:marketing@onefulfillcenter.com" style={{ justifySelf: "start" }}>marketing@onefulfillcenter.com</a>
                <span>8 W Darlington Ave, Kissimmee, FL 34746</span>
              </div>
            </div>
            <div><h3>Amazon &amp; Fulfillment</h3><ul>
              <li><a href="/amazon-fba-prep/">Amazon FBA Prep</a></li>
              <li><a href="/amazon-fbm-fulfillment/">Amazon FBM</a></li>
              <li><a href="/ecommerce-fulfillment/">Ecommerce Fulfillment</a></li>
              <li><a href="/b2b-fulfillment/">B2B Fulfillment</a></li>
              <li><a href="/pick-and-pack/">Pick &amp; Pack</a></li>
              <li><a href="/kitting/">Kitting</a></li>
            </ul></div>
            <div><h3>More Services</h3><ul>
              <li><a href="/warehousing/">Warehousing</a></li>
              <li><a href="/inventory-storage/">Inventory Storage</a></li>
              <li><a href="/returns-management/">Returns Management</a></li>
              <li><a href="/reverse-logistics/">Reverse Logistics</a></li>
              <li><a href="/cross-docking/">Cross Docking</a></li>
              <li><a href="/subscription-fulfillment/">Subscription Fulfillment</a></li>
              <li><a href="/retail-fulfillment/">Retail Fulfillment</a></li>
            </ul></div>
            <div><h3>Channels &amp; Industries</h3><ul>
              <li><a href="/shopify-fulfillment/">Shopify Fulfillment</a></li>
              <li><a href="/walmart-fulfillment/">Walmart Fulfillment</a></li>
              <li><a href="/tiktok-shop-fulfillment/">TikTok Shop Fulfillment</a></li>
              <li><a href="/multichannel-fulfillment/">Multichannel Fulfillment</a></li>
              <li><a href="/apparel-fulfillment/">Apparel Fulfillment</a></li>
              <li><a href="/beauty-cosmetics-fulfillment/">Beauty &amp; Cosmetics</a></li>
              <li><a href="/supplement-fulfillment/">Supplement Fulfillment</a></li>
              <li><a href="/auto-parts-fulfillment/">Auto Parts Fulfillment</a></li>
              <li><a href="/industries/">All Industries</a></li>
            </ul></div>
            <div><h3>Company</h3><ul>
              <li><a href="/#quote">Get a Free Quote</a></li>
              <li><a href="/request-demo/">Request a Demo</a></li>
              <li><a href="/3pl-pricing/">3PL Pricing</a></li>
              <li><a href="/shipbob-alternatives/">ShipBob Alternatives</a></li>
              <li><a href="/3pl-for-small-business/">3PL for Small Business</a></li>
              <li><a href="/fulfillment-center-orlando-florida/">Orlando Fulfillment Center</a></li>
              <li><a href="/fulfillment-software/">Fulfillment Software</a></li>
              <li><a href="/shipping-and-freight/">Shipping &amp; Freight</a></li>
              <li><a href="/custom-packaging/">Custom Packaging</a></li>
              <li><a href="/blog/">Fulfillment Blog</a></li>
              <li><a href="https://onechanneladmin.com/">OneChannelAdmin Software</a></li>
              <li><a href="https://admin.onechanneladmin.com/">Client Login</a></li>
            </ul></div>
          </div>
          <div className="foot-bottom">
            <span>© <span>{new Date().getFullYear()}</span> One Fulfillment Center. All rights reserved. Amazon is a trademark of Amazon.com, Inc.</span>
            <nav className="legal" aria-label="Legal">
              <a href="/privacy-policy/">Privacy Policy</a>
              <a href="/terms-of-service/">Terms of Service</a>
            </nav>
            <div className="social" aria-label="Follow our parent company, OneChannelAdmin">
              <span className="social-label">Follow OneChannelAdmin, our parent company</span>
              <a href="https://www.facebook.com/people/Onechanneladmin/61556811086501/" aria-label="OneChannelAdmin on Facebook" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" /></svg></a>
              <a href="https://www.instagram.com/onechanneladmin/" aria-label="OneChannelAdmin on Instagram" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.2 2.3 2.3 4.2 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.7 2.1 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.7-.2 5.6-2.1 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.7-2.1-5.6-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.7.1 3.9 1.4 4 4 .1 1 .1 1.4.1 4.1s0 3-.1 4c-.1 2.7-1.4 3.9-4 4-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-3.9-1.4-4-4-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-2.7 1.4-3.9 4-4 1-.1 1.3-.1 4-.1z" /></svg></a>
              <a href="https://www.linkedin.com/company/onechanneladmin/" aria-label="OneChannelAdmin on LinkedIn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z" /></svg></a>
              <a href="https://www.youtube.com/@onechanneladmin" aria-label="OneChannelAdmin on YouTube" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12 31 31 0 001 16.8a3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.8 15V9l5.2 3z" /></svg></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
