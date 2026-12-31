[![Karthik Gogisetty · Senior ML Engineer in Mumbai, India](docs/profile.svg)](https://karthikgogisetty.com/)

<p align="center">
  <a href="https://karthikgogisetty.com/"><strong>Portfolio</strong></a> ·
  <a href="public/studio/KarthikGogisetty_2026_27.pdf">Résumé</a> ·
  <a href="https://www.linkedin.com/in/karthik-gogisetty-a6772915b/">LinkedIn</a> ·
  <a href="https://medium.com/@karthikgogisetty">Medium</a> ·
  <a href="https://github.com/karthikgogisetty">GitHub</a>
</p>

# Hi, I’m Karthik 👋

My favourite test set is a blurry photo from someone’s phone.

At IDfy, I build computer vision and NLP systems that read documents, flag suspicious edits and identify businesses from storefront photos. I also work on what happens after deployment, from monitoring model errors to turning failures into better training data.

[Explore 11 interactive demos](https://karthikgogisetty.com/#work) · [Browse my travel photos](https://karthikgogisetty.com/?view=travel)

## Projects

| Project | What we built |
| --- | --- |
| [Kavach](https://www.linkedin.com/feed/update/urn:li:activity:7452333441515143168/) | **2nd place · RBI Harbinger 2025, Tokenised KYC.** Our team built a way to verify identity once and choose which details to share with each institution. I pitched it to the jury. |
| [Lunokhod](https://github.com/karthikgogisetty/Lunokhod) | A multi-terrain rover that detects and extinguishes fires. The repository includes simulations and a link to our research paper. |
| [TorHando](https://github.com/karthikgogisetty/Torhando) | A pick-and-place robot that brings together physical controllers and ROS and Gazebo simulations. |

## Writing

[**Schrödinger’s Cat Lives Inside Your Neural Network**](https://medium.com/@karthikgogisetty/schr%C3%B6dingers-cat-lives-inside-your-neural-network-a-deep-dive-into-superposition-f5a5ce164c7f)

How can a neural network represent more features than it has dimensions? I explore how superposition makes that possible.

## Self-study

- **Machine learning** · [Weekly Python and ML notebooks](https://github.com/karthikgogisetty/_MlFoundations) · [Embedding retrieval benchmark](https://github.com/karthikgogisetty/rag-retrieval-bench)
- **Vision and hardware** · [Image processing exercises](https://github.com/karthikgogisetty/_ExploreCV) · [MSP432 assembly](https://github.com/karthikgogisetty/MSP432P401R)

<details>
<summary><strong>Run and edit this portfolio</strong></summary>

## Local development

Run these commands from the repository root with Python 3 available. The static site needs no package installation.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Open [localhost on port 3000](http://localhost:3000/). With npm installed, run `npm run build` to copy the deployable site into `build/`. Serve that directory at the domain root so absolute asset URLs resolve.

## Editing the site

| Content | Source |
| --- | --- |
| Navigation, profile, selected projects, study links and Medium posts | [public/index.html](public/index.html) |
| Project filters and interactive simulations | [projects.js](public/studio/projects.js) |
| Project highlights and writing styles | [portfolio.css](public/studio/portfolio.css) |
| Travel gallery and routes | [journal.js](public/studio/journal.js) and [travel-data.js](public/studio/travel-data.js) |

Replace the résumé PDF in `public/studio/` and update both links if its filename changes. Medium links are curated manually. The demos run locally in the browser with sample data and require no personal uploads.

</details>

## Credits and rights

README layout inspired by [Awesome GitHub Profile README](https://github.com/abhisheknaiidu/awesome-github-profile-readme).

[Soumyajit’s portfolio](https://github.com/soumyajit4419/Portfolio) inspired the organization of the project links, skills and résumé.

All rights reserved for original work. See [LICENSE](LICENSE) for usage terms. Third-party materials retain their respective licenses.
