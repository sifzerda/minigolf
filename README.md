# ⛳ Miniplex Mini Golf 

## Table of Contents

- [Description](#description)
- [Badges](#badges)
- [Visuals](#visuals)
- [Installation](#installation)
- [Tech](#tech)
- [Support](#support)
- [Contributing](#contributing)
- [Authors and Acknowledgment](#authors-and-acknowledgment)
- [License](#license)
- [Project Status](#project-status)

## Description

A game of mini golf in React.

## Badges

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) 

![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E) ![GitHub](https://img.shields.io/badge/github-%23121011.svg?style=for-the-badge&logo=github&logoColor=white) ![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white) ![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-4B3263?style=for-the-badge&logo=eslint&logoColor=white) ![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white) ![Three.js](https://img.shields.io/badge/three.js-%233E3E3E.svg?style=for-the-badge&logo=three.js&logoColor=white) [![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=fff)](#)

## Visuals

This app has been deployed to Vercel. Visit the site: [Miniplex Mini Golf](https://nx-pool.vercel.app/)

![pic1](...)
![pic2](...)
![pic4](...)

## Installation

Play through browser, or clone into local machine and open on IDE:

```bash
# clone the repo
git clone https://github.com/sifzerda/minigolf.git

# move into directory
cd minigolf

# install dependencies
npm install

# run server
npm run start
```
## Tech

- [React](https://reactjs.org/)
- [Tailwindcss](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)
- [Three.js](https://threejs.org/)
- [Polygon Clipping](https://www.npmjs.com/package/polygon-clipping)
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber)
- [React Drei](https://github.com/pmndrs/drei)
- [React Three Postprocessing](https://github.com/pmndrs/react-three-postprocessing)
- [Postprocessing](https://github.com/pmndrs/postprocessing)
- [React Router](https://reactrouter.com/en/main)
- [Miniplex](https://github.com/pmndrs/miniplex)
- [Rapier](https://github.com/dimforge/rapier)
- [Zustand](https://github.com/pmndrs/zustand)
- [ESLint](https://eslint.org/)

## Support

For support, users can contact me through my portfolio contact form: [here](https://next-portfolio-sifzerdas-projects.vercel.app/contact)

## Contributing

Any contributions you make are greatly appreciated.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement". 
1.	Fork the Project
2.	Create your Feature Branch (git checkout -b feature/NewFeature)
3.	Commit your Changes (git commit -m 'Add some NewFeature')
4.	Push to the Branch (git push origin feature/NewFeature)
5.	Open a Pull Request

## Authors and acknowledgment

The author acknowledges and credits those who have contributed to this project.

## License

Distributed under the MIT License. See LICENSE.txt for more information.

## Project status

This project is incomplete and requires further development. Currently the highscores page, if any, is just for display, further development is needed to allow users to submit their scores.

## Tasks

- [ ] 
- [ ]
- [ ]courses, and add selection of 9, 18, 27, or 36 courses





## Terrain Features Examples

### Obstacles: 

      {
        type: "hill",
        position: [0, 0],
        radius: 3,
        height: 2.5,
      },

      {
        type: "valley",
        position: [2, -8],
        radius: 6,
        depth: 1.2,
      },

      {
        type: "ridge",
        start: [-8, -12],
        end: [-3, 10],
        width: 2,
        height: 0.5,
      },

### Surfaces:

    {
      id: "water-01",
      type: "water",
      position: [0, 0, -5],
      points: [
        [-3, -4],
        [0, -3],
        [2, -4],
        [3, -6],
        [1, -8],
        [-2, -7],
      ],
      depth: 0.65,
      color: "#1479a8",
      basinColor: "#52636a",
      respawnPosition: [0, 0.5, -2],
    },




    - Once all maps are finished, use screenshots of courses 
    rather than using coursemap renderer





    - [ ] Change some environments: neon dark/UV, jungle, swamp, industrial/factory, cave, urban, spooky/halloween, christmas, gnome flamingo garden poolside, birthday party, construction yard, ...


```bash
# branch commands

git switch main
git pull origin main
git merge refactor/architecture --no-ff
git push origin main

```