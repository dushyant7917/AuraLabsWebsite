import { lazy } from "react";
import { Route, Routes } from "react-router";
import {
  SANSKAAR_APP_LINK_PATH,
  SANSKAAR_AUTH_PATH,
  SANSKAAR_EXPERIMENTS,
} from "./components/sanskaar/config";
import FunnelPage from "./components/sanskaar/FunnelPage";
import AuraBackdrop from "./components/AuraBackdrop";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Apps from "./components/Apps";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import TermsAndConditions from "./pages/sanskaar/TermsAndConditions";
import PrivacyPolicy from "./pages/sanskaar/PrivacyPolicy";
import RefundsAndCancellation from "./pages/sanskaar/RefundsAndCancellation";
import ShippingPolicy from "./pages/sanskaar/ShippingPolicy";
import CompanyTerms from "./pages/company/TermsAndConditions";
import CompanyPrivacy from "./pages/company/PrivacyPolicy";
import CompanyContact from "./pages/company/Contact";
import CompanyPricing from "./pages/company/Pricing";
import CompanyRefunds from "./pages/company/RefundsAndCancellations";
import CompanyShipping from "./pages/company/ShippingPolicy";
import SanskaarHome from "./pages/sanskaar/Home";
import SanskaarContact from "./pages/sanskaar/Contact";
import SanskaarDataDeletion from "./pages/sanskaar/DataDeletion";

// The payment funnel and its analytics load only when visited.
const Experiment = lazy(() => import("./pages/sanskaar/Experiment"));
const Auth = lazy(() => import("./pages/sanskaar/Auth"));
const AppLink = lazy(() => import("./pages/sanskaar/AppLink"));

function Home() {
  return (
    <div className="relative min-h-screen">
      <AuraBackdrop twinkles />
      <Navbar />
      <main>
        <Hero />
        <Apps />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/terms-and-conditions" element={<CompanyTerms />} />
      <Route path="/privacy-policy" element={<CompanyPrivacy />} />
      <Route path="/contact" element={<CompanyContact />} />
      <Route path="/pricing" element={<CompanyPricing />} />
      <Route path="/refunds-and-cancellations" element={<CompanyRefunds />} />
      <Route path="/shipping-policy" element={<CompanyShipping />} />
      <Route path="/sanskaar" element={<SanskaarHome />} />
      <Route path="/sanskaar/terms-and-conditions" element={<TermsAndConditions />} />
      <Route path="/sanskaar/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/sanskaar/refunds-and-cancellation" element={<RefundsAndCancellation />} />
      <Route path="/sanskaar/shipping-policy" element={<ShippingPolicy />} />
      <Route path="/sanskaar/data-deletion" element={<SanskaarDataDeletion />} />
      <Route path="/sanskaar/contact" element={<SanskaarContact />} />
      <Route
        path={SANSKAAR_AUTH_PATH}
        element={
          <FunnelPage>
            <Auth />
          </FunnelPage>
        }
      />
      <Route
        path={SANSKAAR_APP_LINK_PATH}
        element={
          <FunnelPage>
            <AppLink />
          </FunnelPage>
        }
      />
      {SANSKAAR_EXPERIMENTS.map((experiment) => (
        <Route
          key={experiment}
          path={`/sanskaar/${experiment}`}
          element={
            <FunnelPage>
              <Experiment key={experiment} experiment={experiment} />
            </FunnelPage>
          }
        />
      ))}
    </Routes>
  );
}
