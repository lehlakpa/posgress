# note dont analyze this this is just for the developer test

https://posgress.vercel.app/api/auth/register
{
  "fullname": "Asha Rai",
  "username": "asha",
  "number": "9800000000",
  "gender": "female",
  "date_of_birth": "2000-05-20",
  "password": "StrongPass123",
  "profile_url": null
}


https://posgress.vercel.app/api/auth/login
{
  "username": "asha",
  "password": "StrongPass123"
}

https://posgress.vercel.app/api/auth/me
header: authorization Bearer<accessToken>


https://posgress.vercel.app/api/auth/refresh 
{
  "refreshToken": "<refreshToken>"
}
https://posgress.vercel.app/api/auth/logout
{
  "refreshToken": "<हालको refreshToken>"
}