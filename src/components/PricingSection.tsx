"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FALLBACK_PLANS,
  type PlanInfo,
  formatCompactNumber,
  formatIdrPrice,
  listPlans,
} from "@/lib/controlPlane";
import { CONTACT_EMAIL } from "@/lib/site";

export function PricingSection() {
  const [plans, setPlans] = useState<PlanInfo[]>(FALLBACK_PLANS);
  const [source, setSource] = useState<"loading" | "live" | "reference">(
    "loading",
  );

  useEffect(() => {
    let active = true;
    listPlans()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.plans) && res.plans.length > 0) {
          setPlans(res.plans);
          setSource("live");
        } else {
          setSource("reference");
        }
      })
      .catch(() => {
        if (!active) return;
        setSource("reference");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {source === "reference" && (
        <p className="pricing-meta-note" role="status">
          <IconInfoCircle size={16} stroke={1.7} aria-hidden="true" />
          <span>
            Showing reference plan quotas while the live control plane is
            unreachable. Final quotas sync automatically inside the Console.
          </span>
        </p>
      )}

      <div className="pricing-grid">
        {plans.map((plan) => {
          const id = plan.id.toLowerCase();
          const isFree = id === "free";
          const isEnterprise = id === "enterprise";

          return (
            <article key={plan.id} className="plan-card">
              <span className="luminous-rule" aria-hidden="true" />
              <div>
                <div className="plan-card-top">
                  <h3 className="plan-name">{plan.name}</h3>
                </div>
                <p className="plan-price tabular">{formatIdrPrice(plan)}</p>

                <dl className="plan-spec-list">
                  <div className="plan-spec-row">
                    <dt>Daily requests</dt>
                    <dd>{formatCompactNumber(plan.requests_per_day)}</dd>
                  </div>
                  <div className="plan-spec-row">
                    <dt>WebSocket streams</dt>
                    <dd>{formatCompactNumber(plan.ws_connections)}</dd>
                  </div>
                  <div className="plan-spec-row">
                    <dt>Burst rate / min</dt>
                    <dd>{formatCompactNumber(plan.rate_limit_per_min)}</dd>
                  </div>
                  <div className="plan-spec-row">
                    <dt>News history</dt>
                    <dd>
                      {plan.news_history_days}{" "}
                      {plan.news_history_days === 1 ? "day" : "days"}
                    </dd>
                  </div>
                </dl>
              </div>

              {isEnterprise ? (
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                    "PIA Enterprise Inquiry",
                  )}`}
                  className="btn-secondary"
                >
                  Contact sales
                </a>
              ) : isFree ? (
                <Link href="/console?mode=register" className="btn-primary">
                  Create free account
                </Link>
              ) : (
                <Link
                  href={`/console?tab=plans&request=${encodeURIComponent(plan.id)}`}
                  className="btn-secondary"
                >
                  Request {plan.name}
                </Link>
              )}
            </article>
          );
        })}
      </div>

      <p className="pricing-footnote">
        Plan upgrades are submitted through the Developer Console and activated
        after administrator review.
      </p>
    </div>
  );
}
