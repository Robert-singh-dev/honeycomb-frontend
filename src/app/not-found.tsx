import Link from "next/link";
import { HONEYCOMB_ORIGIN } from "@/lib/site-config";

export default function NotFound() {
  return (
    <section className="ErroR_des_hc_section">
      <div className="ErroR_des_hc_grid_overlay" aria-hidden="true" />

      <svg
        className="ErroR_des_hc_arcs_svg"
        viewBox="0 0 1440 810"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M580 -80 C760 170 780 560 540 900"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth={1.5}
        />
        <path
          d="M840 920 C780 540 980 180 1520 205"
          stroke="rgba(255, 255, 255, 0.68)"
          strokeWidth={1.5}
        />
      </svg>

      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_1" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_2" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_3" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_4" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_5" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_6" aria-hidden="true" />
      <span className="ErroR_des_hc_dot ErroR_des_hc_dot_7" aria-hidden="true" />

      <div className="container ErroR_des_hc_container">
        <div className="row ErroR_des_hc_row g-4 g-lg-5">
          <div className="col-12 col-lg-5 col-xl-5">
            <div className="ErroR_des_hc_content_box">
              <h1 className="ErroR_des_hc_code">404</h1>
              <h2 className="ErroR_des_hc_heading">
                Page not{" "}
                <span className="ErroR_des_hc_heading_accent">found.</span>
              </h2>
              <p className="ErroR_des_hc_desc">
                The page you are looking for has moved or no longer exists.
              </p>
              <div className="ErroR_des_hc_actions">
                <Link
                  href="/"
                  className="ErroR_des_hc_btn ErroR_des_hc_btn_primary"
                >
                  <span>Back to Home</span>
                  <svg
                    className="ErroR_des_hc_btn_icon"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.333 8H12.667M12.667 8L8.667 4M12.667 8L8.667 12"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
                <Link
                  href="/our-work/"
                  className="ErroR_des_hc_btn ErroR_des_hc_btn_outline"
                >
                  <span>Explore the work</span>
                  <svg
                    className="ErroR_des_hc_btn_icon"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.333 8H12.667M12.667 8L8.667 4M12.667 8L8.667 12"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-7 col-xl-7">
            <div className="ErroR_des_hc_visual_wrap">
              <img
                src={`${HONEYCOMB_ORIGIN}/wp-content/uploads/2026/11/error-img-1.png`}
                alt="3D characters holding a magnifying glass and compass searching for a missing page"
                className="ErroR_des_hc_graphic_img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
