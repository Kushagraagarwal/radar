
export type ProfileScreenEvent = 
  | { name: 'view'; details: { page: 'profile' } }
  | { name: 'click'; details: { component: 'edit-profile-button' } };
