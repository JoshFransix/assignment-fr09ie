import DummyImage from '../../assets/img/user-icon.png';

const Friend = (props) => {
  const { data } = props;
  return (
    <div className="mb-[15px] flex border-b border-[#dedde2] pb-2">
      <div className="image-n-activity">
        <img className="mr-3 h-10 w-10 rounded-full" src={DummyImage} alt="" />
        <span
          className={`relative -right-[30px] h-[5px] w-[5px] ${
            data.is_active ? 'text-green-600' : 'text-red-600'
          } friends-activity`}>
          ●
        </span>
      </div>
      <div>
        <p className="leading-none text-[#292a30]">{data.name}</p>
        <span className="text-xs text-[#adadb2]">{data.time_sent}</span>
      </div>
    </div>
  );
};

export default Friend;
