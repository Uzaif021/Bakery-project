import { ANNOUNCEMENT_TEXT } from '../../utils/constants.js';
import { Icon } from '../common/Icons.jsx';

export default function AnnouncementBar() {
  return (
    <div className="bg-chocolate text-white">
      <div className="container-page flex items-center justify-center gap-2 py-2 text-center">
        <Icon name="sparkles" className="hidden h-3.5 w-3.5 shrink-0 text-caramel sm:block" />
        <p className="text-[11px] font-medium tracking-wide sm:text-xs">{ANNOUNCEMENT_TEXT}</p>
      </div>
    </div>
  );
}
