# frozen_string_literal: true

# Static Widgets — Pre-renders ```roadmap and ```expertise fenced code blocks
# at Jekyll build time to eliminate client-side DOM replacement, reduce JS work,
# and prevent Cumulative Layout Shift (CLS).
#
# Follows the same post_render hook pattern as _plugins/inline_cards.rb so
# Hydejack's hy-push-state navigation receives ready-to-paint semantic HTML.

require 'cgi'
require 'yaml'

module Jekyll
  module StaticWidgets
    # Neutral slate progression with single brand accent (#680c2c) for current phase
    PHASE_COLORS = {
      '1' => '#64748b',
      '2' => '#475569',
      '3' => '#334155',
      '4' => '#193747',
      '5' => '#680c2c',
    }.freeze

    def self.decode_entities(str)
      decoded = CGI.unescapeHTML(str.to_s)
      previous = nil
      while decoded != previous
        previous = decoded
        decoded = decoded.gsub(/<[^>]+>/, '')
      end
      decoded
    end

    def self.strip_front_matter_fences(raw)
      decode_entities(raw)
        .gsub("\r\n", "\n")
        .strip
        .sub(/\A---\s*\n?/, '')
        .sub(/\n?---\s*\z/, '')
        .strip
    end

    def self.esc(str)
      CGI.escapeHTML(str.to_s)
    end

    def self.render_roadmap(raw_content, lang: 'en')
      content = strip_front_matter_fences(raw_content)
      items = YAML.safe_load(content)
      return nil unless items.is_a?(Array) && !items.empty?

      is_ko = lang.to_s.downcase.start_with?('ko')
      current_label = is_ko ? '현재' : 'Current'

      html = ['<div class="rm-wrap">']
      items.each_with_index do |item, i|
        next unless item.is_a?(Hash)

        last = (i == items.length - 1)
        is_current = item['current'].to_s == 'true'
        classes = 'rm-entry'
        classes += ' rm-current' if is_current
        classes += ' rm-last' if last

        title = item['title'].to_s.strip
        subtitle = item['subtitle'].to_s.strip
        period = item['period'].to_s.strip
        # One line of text, or a YAML list for bullets.
        description = Array(item['description']).map { |d| d.to_s.strip }.reject(&:empty?)
        img = item['img'].to_s.strip
        icon = item['icon'].to_s.strip

        html << %(<div class="#{classes}">)

        if !img.empty?
          html << %(<div class="rm-dot rm-dot--img"><img src="#{esc(img)}" alt="#{esc(title)}" width="40" height="40" loading="lazy" decoding="async"></div>)
        else
          html << %(<div class="rm-dot">#{esc(icon.empty? ? '●' : icon)}</div>)
        end

        unless period.empty?
          yr = period.split('–').first.to_s.strip.split('-').first.to_s.strip
          html << %(<div class="rm-year-badge">#{esc(yr)}</div>) unless yr.empty?
        end

        html << '<div class="rm-card">'
        html << %(<div class="rm-badge-current">#{esc(current_label)}</div>) if is_current
        html << %(<p class="rm-org">#{esc(title)}</p>)
        html << %(<p class="rm-role">#{esc(subtitle)}</p>) unless subtitle.empty?
        html << %(<p class="rm-period">#{esc(period)}</p>) unless period.empty?

        unless description.empty?
          if description.length == 1
            html << %(<p class="rm-desc">#{esc(description.first)}</p>)
          else
            lis = description.map { |p| "<li>#{esc(p)}</li>" }.join
            html << %(<ul class="rm-desc-list">#{lis}</ul>)
          end
        end

        html << '</div></div>'
      end
      html << '</div>'
      html.join
    rescue => e
      Jekyll.logger.warn 'StaticWidgets:', "Failed to render roadmap block: #{e.message}"
      nil
    end

    def self.render_expertise(raw_content, lang:)
      content = strip_front_matter_fences(raw_content)
      data = YAML.safe_load(content)
      return nil unless data.is_a?(Hash)

      phases = Array(data['phases'])
      items = Array(data['items'])
      return nil if items.empty?

      is_ko = lang.to_s.downcase.start_with?('ko')
      now_y = Time.now.year

      phase_map = Hash.new { |h, k| h[k] = [] }
      items.each do |it|
        next unless it.is_a?(Hash)

        phase_map[(it['phase'] || '1').to_s] << it
      end

      html = ['<div class="exp-grid">']
      phases.reverse.each do |phase|
        next unless phase.is_a?(Hash)

        pid = phase['id'].to_s
        pitems = phase_map[pid]
        next if pitems.empty?

        color = PHASE_COLORS[pid] || '#525252'
        is_current = (pid == '5' || phase['current'].to_s == 'true')
        phase_label = is_ko ? (phase['label_ko'] || phase['label']) : phase['label']

        html << '<div class="exp-phase">'
        html << %(<div class="exp-phase-header" style="color:#{color};">)
        html << %(<span class="exp-phase-dot" style="background:#{color};"></span>)
        html << esc(phase_label)
        html << '</div>'
        html << '<div class="exp-cards">'

        pitems.each do |item|
          to_y = item['to'].to_i
          to_y = now_y if to_y.zero?
          to_str = to_y >= now_y ? (is_ko ? '현재' : 'Present') : to_y.to_s
          card_class = is_current ? 'exp-card exp-card--current' : 'exp-card'
          skills = item['skills'].to_s.strip

          html << %(<div class="#{card_class}">)
          html << %(<p class="exp-name">#{esc(item['label'])}</p>)
          html << %(<p class="exp-period">#{esc(item['from'])} – #{esc(to_str)}</p>)
          html << %(<p class="exp-skills">#{esc(skills)}</p>) unless skills.empty?
          html << '</div>'
        end

        html << '</div></div>'
      end
      html << '</div>'
      html.join
    rescue => e
      Jekyll.logger.warn 'StaticWidgets:', "Failed to render expertise block: #{e.message}"
      nil
    end
  end
end

STATIC_ROADMAP_PATTERN = /
  <div[^>]+\blanguage-roadmap\b[^>]*>.*?<code(?:[^>]*)>(.*?)<\/code>.*?<\/div>
  |
  <pre[^>]*>\s*<code\s+class="language-roadmap">(.*?)<\/code>\s*<\/pre>
/xm

STATIC_EXPERTISE_PATTERN = /
  <div[^>]+\blanguage-expertise\b[^>]*>.*?<code(?:[^>]*)>(.*?)<\/code>.*?<\/div>
  |
  <pre[^>]*>\s*<code\s+class="language-expertise">(.*?)<\/code>\s*<\/pre>
/xm

Jekyll::Hooks.register([:posts, :documents, :pages], :post_render) do |item|
  next unless item.output_ext == '.html'
  next unless item.output

  if item.output.include?('language-roadmap')
    lang = item.data['lang'] || item.site.config['lang'] || 'en'
    item.output = item.output.gsub(STATIC_ROADMAP_PATTERN) do
      raw = Regexp.last_match(1) || Regexp.last_match(2)
      Jekyll::StaticWidgets.render_roadmap(raw.to_s, lang: lang) || Regexp.last_match(0)
    end
  end

  if item.output.include?('language-expertise')
    lang = item.data['lang'] || item.site.config['lang'] || 'en'
    item.output = item.output.gsub(STATIC_EXPERTISE_PATTERN) do
      raw = Regexp.last_match(1) || Regexp.last_match(2)
      Jekyll::StaticWidgets.render_expertise(raw.to_s, lang: lang) || Regexp.last_match(0)
    end
  end
end
