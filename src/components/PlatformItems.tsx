import {
  IconCalendarStats,
  IconChartCandle,
  IconCode,
  IconFileDescription,
  IconGauge,
  IconKey,
  IconNews,
  IconTicket,
} from "@tabler/icons-react";
import { PLATFORM_ITEMS } from "@/lib/site";

const ICONS = {
  key: IconKey,
  ticket: IconTicket,
  gauge: IconGauge,
  candle: IconChartCandle,
  calendar: IconCalendarStats,
  news: IconNews,
  code: IconCode,
  spec: IconFileDescription,
} as const;

export function PlatformItems() {
  return (
    <ul className="items-grid">
      {PLATFORM_ITEMS.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <li key={item.title} className="item-cell">
            <h3 className="item-title">
              <Icon size={19} stroke={1.45} aria-hidden="true" className="item-icon" />
              {item.title}
            </h3>
            <p className="item-desc">{item.body}</p>
          </li>
        );
      })}
    </ul>
  );
}
