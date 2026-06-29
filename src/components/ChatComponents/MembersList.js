import React from 'react';
import { useSelector } from 'react-redux';

import placeHolderImg from '../../assets/img/user-icon.png';


const MemberListing = (props) => {
  const { memberList, theme } = props;
  const user = useSelector((state) => state?.auth?.value?.user);

  return (
    <div className={`member-list ${theme}`}>
      <div className="p-4 text-white">
        <h3>
          Who is <span>Online?</span>
        </h3>
      </div>
      {/* <div className='member-search'>
        <input 
        className={'pn-msg-input__textarea'} 
        value={membersFilter} 
        type={'text'} 
        placeholder='Search...' 
        onChange={(e) => setMembersFilter(e.target.value)} />
        <button onClick={() => userFilter()}>
          <SendIcon />
        </button>
      </div> */}
      <div className='members'>
        {memberList?.map((item) => (
          <div key={item} className='single-member'>
            {user.username === item ? <img src={user?.image} alt={'user'} /> : <img src={placeHolderImg} alt={'user'} />}
            
            <p>{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MemberListing;