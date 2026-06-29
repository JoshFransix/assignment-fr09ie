import useComponentVisible from '../../hooks/useComponentVisible';

import SmileyBox from '../micro/SmileyBox';
import { SmileyIcon, ShareIcon, XIconLight } from '../../assets/icons';

import DummyImage from '../../assets/img/user-icon.png';

const UserMessage = (props) => {
  const { data } = props;
  const { ref, isComponentVisible, setIsComponentVisible } = useComponentVisible(false);
  return (
    <div id="singleMessage" className="single-message p-6">
      <div className="mb-6 flex flex-row-reverse items-center gap-5">
        <img className="h-10 w-10 rounded-full" src={DummyImage} alt={'user'} />
        <h4 className="text-[#003651]">{data.name}</h4>
        <span className="text-xs text-[#829caa]">{new Date(data.time_sent).toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-2.5">
        <div className="relative flex gap-2.5">
          {isComponentVisible && (
            <SmileyBox ref={ref} input={''} setInput={() => {}} />
          )}
          <button
            type="button"
            className="border-none bg-transparent p-0 text-primary-theme outline-none"
            onClick={() => setIsComponentVisible(!isComponentVisible)}>
            <SmileyIcon className="h-[25px] w-[25px]" />
          </button>
          <button type="button" className="border-none bg-transparent p-0 text-primary-theme outline-none">
            <ShareIcon className="h-[25px] w-[25px]" />
          </button>
          <button type="button" className="border-none bg-transparent p-0 text-primary-theme outline-none">
            <XIconLight className="h-[25px] w-[25px]" />
          </button>
        </div>
        <div className="rounded-[0%_20px] bg-[#f2f5f6] p-6">
          <p>{data.message}</p>
        </div>
      </div>
    </div>
  );
};

export default UserMessage;
