/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const users = app.findCollectionByNameOrId("_pb_users_auth_");

  // Enable OTP authentication
  users.otp.enabled = true;
  users.otp.duration = 600; // 10 minutes

  // Set session auth token duration to 30 days in seconds (30 * 24 * 60 * 60)
  users.authToken.duration = 2592000;

  // Disable password authentication completely
  users.passwordAuth.enabled = false;

  return app.save(users);
}, (app) => {
  const users = app.findCollectionByNameOrId("_pb_users_auth_");
  users.otp.enabled = false;
  users.passwordAuth.enabled = true;
  users.authToken.duration = 1209600; // 14 days default
  return app.save(users);
});
