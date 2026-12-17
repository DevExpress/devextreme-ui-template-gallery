import React from 'react';

import Button from 'devextreme-react/button';

import './LoginOauth.scss';

export const LoginOauth = () => {
  return (
    <div className='oauth-button-container'>
      <p>or</p>
      <Button
        width='100%'
        icon='icons/google-logo.svg'
        text='Sign In with Google'
        stylingMode='outlined'
      />
      <Button
        width='100%'
        icon='icons/microsoft-logo.svg'
        text='Sign In with Microsoft'
        stylingMode='outlined'
      />
    </div>
  );
};
