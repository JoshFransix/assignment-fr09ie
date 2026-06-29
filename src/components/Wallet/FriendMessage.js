import SmileyBox from '../micro/SmileyBox';

import DummyImage from '../../assets/img/user-icon.png';
import { ShareIcon, SmileyIcon } from '../../assets/icons';
import useComponentVisible from '../../hooks/useComponentVisible';

const FriendMessage = (props) => {
  const { data } = props;
  const { ref, isComponentVisible, setIsComponentVisible } = useComponentVisible(false);
  return (
    <div id="singleMessage" className="single-message p-6">
      <div className="mb-6 flex items-center gap-5">
        <img className="h-10 w-10 rounded-full" src={DummyImage} alt={'user'} />
        <h4 className="text-[#003651]">{data.name}</h4>
        <span className="text-xs text-[#829caa]">{new Date(data.time_sent).toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-2.5">
        <div className="rounded-[0%_20px] bg-[#f2f5f6] p-6">
          <p>{data.message}</p>
        </div>
        <div className="relative flex gap-2.5">
          {isComponentVisible && (
            <SmileyBox ref={ref} input={''} setInput={() => {}} />
          )}
          <button
            type="button"
            className="border-none bg-transparent p-0 text-primary-theme outline-none"
            onClick={() => setIsComponentVisible((prev) => !prev)}>
            <SmileyIcon className="h-[25px] w-[25px]" />
          </button>
          <button type="button" className="border-none bg-transparent p-0 text-primary-theme outline-none">
            <ShareIcon className="h-[25px] w-[25px]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FriendMessage;
