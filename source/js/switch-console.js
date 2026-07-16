(function () {
  'use strict'

  function getScreen () {
    return document.querySelector('.switch-screen')
  }

  function triggerHomeDeck (direction) {
    var selector = direction === 'previous'
      ? '[data-toybox-direction="previous"]'
      : '[data-toybox-direction="next"]'
    var control = document.querySelector('.toybox-deck-controls ' + selector)
    if (!control) return false
    control.click()
    return true
  }

  function scrollScreen (direction) {
    var screen = getScreen()
    if (!screen) return
    screen.scrollBy({
      top: Math.max(220, screen.clientHeight * 0.72) * direction,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    })
  }

  function activate (action) {
    if (action === 'scroll-up') return scrollScreen(-1)
    if (action === 'scroll-down') return scrollScreen(1)
    if (action === 'previous') {
      if (!triggerHomeDeck('previous')) window.history.back()
      return
    }
    if (action === 'next') {
      if (!triggerHomeDeck('next')) scrollScreen(1)
      return
    }
    if (action === 'search') {
      var search = document.querySelector('#search-button a')
      if (search) search.click()
      return
    }
    if (action === 'settings') {
      var settings = document.getElementById('toybox-preferences-btn')
      if (settings) settings.click()
    }
  }

  function bindControls () {
    document.querySelectorAll('[data-switch-action]').forEach(function (control) {
      if (control.dataset.switchBound === 'true') return
      control.dataset.switchBound = 'true'
      control.addEventListener('click', function () {
        activate(control.dataset.switchAction)
      })
    })
  }

  function updateScreenState () {
    var screen = getScreen()
    if (!screen) return
    var width = screen.clientWidth
    var height = screen.clientHeight
    var max = Math.max(0, screen.scrollHeight - screen.clientHeight)
    var progress = max ? Math.round((screen.scrollTop / max) * 100) : 0
    screen.style.setProperty('--switch-screen-width', width + 'px')
    screen.style.setProperty('--switch-screen-height', height + 'px')
    screen.classList.toggle('switch-screen--compact', width < 720)
    screen.classList.toggle('switch-screen--single', width < 900)
    screen.classList.toggle('switch-screen--wide', width >= 1000)
    screen.classList.toggle('switch-screen--short', height < 460)
    screen.classList.toggle('switch-screen--tall', height >= 650)
    document.documentElement.style.setProperty('--switch-screen-progress', progress + '%')
    document.body.classList.toggle('switch-screen-scrolled', screen.scrollTop > 24)
  }

  function init () {
    bindControls()
    var screen = getScreen()
    if (!screen || screen.dataset.switchScreenBound === 'true') return
    screen.dataset.switchScreenBound = 'true'
    screen.addEventListener('scroll', updateScreenState, { passive: true })
    updateScreenState()
  }

  document.addEventListener('DOMContentLoaded', init)
  document.addEventListener('pjax:complete', init)
  window.addEventListener('resize', updateScreenState, { passive: true })
})()
