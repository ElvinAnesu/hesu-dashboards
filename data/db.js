export const USER_ROLES = {
    ADMIN: 'admin',
    CLIENT: 'client',
    STAFF: 'staff'
};

// Users database
export const users = [
    {
        id: 1,
        email: 'elvin.kakomo@hesu.co.tz',
        password: 'Hesu@2021', // In a real app, this would be hashed
        name: 'Elvin Kakomo',
        role: USER_ROLES.ADMIN,
        createdAt: '2024-03-12'
    },
    {
        id: 2,
        email: 'gain.tawodzera@hesu.co.tz',
        password: 'Hesu@2021',
        name: 'Gain Tawodzera',
        role: USER_ROLES.ADMIN,
        createdAt: '2024-03-12'
    },
    {
        id: 3,
        email: 'evelina.ibrahim@hesu.co.tz',
        password: 'Hesu@2021',
        name: 'Evelina Ibrahim',
        role: USER_ROLES.STAFF,
        createdAt: '2024-03-12'
    } ,
    {
        id: 4,
        email: 'salma.alhilal@hesu.co.tz',
        password: 'Salma.4321!',
        name: 'Salma Alhilal',
        role: USER_ROLES.ADMIN,
        createdAt: '2024-03-12'
    } ,
    {
        id: 6,
        email: 'michael.jansen@hesu.co.tz',
        password: 'Mike.4321!',
        name: 'Michaek Jansen',
        role: USER_ROLES.ADMIN,
        createdAt: '2024-03-12'
    } ,
    {
        id: 7,
        email: 'athumanissa@hesu.co.tz',
        password: 'Athumanisa.4321!',
        name: 'Athumanisa',
        role: USER_ROLES.STAFF,
        createdAt: '2024-03-12'
    } ,
    {
        id: 8,
        email: 'adinan.amir@hesu.co.tz',
        password: 'Adinan.4321!',
        name: 'Adinan Amir',
        role: USER_ROLES.STAFF,
        createdAt: '2024-03-12'
    } ,
    {
        id: 9,
        email: 'julius.myenda@hesu.co.tz',
        password: 'Julius.4321!',
        name: 'Julius Myenda',
        role: USER_ROLES.STAFF,
        createdAt: '2024-03-12'
    } ,
    {
        id: 10,
        email: 'shonronald.joseph@hesu.co.tz',
        password: 'Shonronald.4321!',
        name: 'Shonrald Joseph',
        role: USER_ROLES.STAFF,
        createdAt: '2024-03-12'
    } ,
    // {
    //     id: 11,
    //     email: 'michael.jansen@hesu.co.tz',
    //     password: 'Mike.4321!',
    //     name: 'Michaek Jansen',
    //     role: USER_ROLES.ADMIN,
    //     createdAt: '2024-03-12'
    // } ,
    // {
    //     id: 12,
    //     email: 'michael.jansen@hesu.co.tz',
    //     password: 'Mike.4321!',
    //     name: 'Michaek Jansen',
    //     role: USER_ROLES.ADMIN,
    //     createdAt: '2024-03-12'
    // } , {
    //     id: 13,
    //     email: 'michael.jansen@hesu.co.tz',
    //     password: 'Mike.4321!',
    //     name: 'Michaek Jansen',
    //     role: USER_ROLES.ADMIN,
    //     createdAt: '2024-03-12'
    // } , {
    //     id: 14,
    //     email: 'michael.jansen@hesu.co.tz',
    //     password: 'Mike.4321!',
    //     name: 'Michaek Jansen',
    //     role: USER_ROLES.ADMIN,
    //     createdAt: '2024-03-12'
    // } ,
    
];