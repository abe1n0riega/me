// Pipeline: compila el sitio estático y publica dist/ en la rama gh-pages.
// Requisitos en Jenkins: agente con Node.js 18+ y una credencial "Username with password"
// con id 'github-pages' (usuario de GitHub + Personal Access Token con permiso repo).
pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds() }
  environment {
    REPO = 'github.com/TU_USUARIO/TU_REPO.git'   // <-- cámbialo
  }
  stages {
    stage('Build') {
      steps {
        sh 'node --version'
        sh 'npm run build'
        sh 'test -f dist/index.html'
      }
    }
    stage('Archive') {
      steps { archiveArtifacts artifacts: 'dist/**', fingerprint: true }
    }
    stage('Deploy a GitHub Pages') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'github-pages', usernameVariable: 'GH_USER', passwordVariable: 'GH_TOKEN')]) {
          sh '''
            set -e
            cd dist
            git init -q
            git checkout -q -b gh-pages
            git config user.name  "Jenkins"
            git config user.email "jenkins@localhost"
            git add -A
            git commit -q -m "Deploy build ${BUILD_NUMBER}"
            git push -f "https://${GH_USER}:${GH_TOKEN}@${REPO}" gh-pages
          '''
        }
      }
    }
  }
}
